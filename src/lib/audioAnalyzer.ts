import type { AcousticSignalStats } from '../types/training';

function computeRms(samples: Float32Array, start: number, len: number): number {
  let sum = 0;
  const end = Math.min(samples.length, start + len);
  const count = end - start;
  if (count <= 0) return 0;
  for (let i = start; i < end; i++) {
    const v = samples[i];
    sum += v * v;
  }
  return Math.sqrt(sum / count);
}

function estimateFrameF0(
  samples: Float32Array,
  start: number,
  len: number,
  sampleRate: number
): number | null {
  const minLag = Math.floor(sampleRate / 340); // ~340 Hz
  const maxLag = Math.floor(sampleRate / 65);  // ~65 Hz
  if (start + len > samples.length || maxLag >= len) return null;

  let energy = 0;
  for (let i = 0; i < len; i++) {
    const v = samples[start + i];
    energy += v * v;
  }
  if (energy < 1e-5) return null;

  let bestLag = -1;
  let bestCorr = 0;
  const window = len - maxLag;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let cross = 0;
    let e1 = 0;
    let e2 = 0;
    for (let i = 0; i < window; i++) {
      const a = samples[start + i];
      const b = samples[start + i + lag];
      cross += a * b;
      e1 += a * a;
      e2 += b * b;
    }
    const denom = Math.sqrt(e1 * e2);
    if (denom > 0) {
      const corr = cross / denom;
      if (corr > bestCorr) {
        bestCorr = corr;
        bestLag = lag;
      }
    }
  }

  if (bestLag > 0 && bestCorr >= 0.52) {
    return sampleRate / bestLag;
  }
  return null;
}

function zeroCrossingRate(samples: Float32Array, start: number, len: number): number {
  const end = Math.min(samples.length, start + len);
  let crossings = 0;
  for (let i = start + 1; i < end; i++) {
    if ((samples[i - 1] >= 0 && samples[i] < 0) || (samples[i - 1] < 0 && samples[i] >= 0)) {
      crossings++;
    }
  }
  return crossings / Math.max(1, end - start);
}

async function computeLowFreqEnergyRatio(buffer: AudioBuffer): Promise<number> {
  try {
    const offline = new OfflineAudioContext(1, buffer.length, buffer.sampleRate);
    const src = offline.createBufferSource();
    src.buffer = buffer;

    const filter = offline.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    filter.Q.value = 0.707;

    src.connect(filter);
    filter.connect(offline.destination);
    src.start(0);

    const rendered = await offline.startRendering();
    const lowData = rendered.getChannelData(0);
    const fullData = buffer.getChannelData(0);

    let lowEnergy = 0;
    let fullEnergy = 0;
    for (let i = 0; i < fullData.length; i++) {
      lowEnergy += lowData[i] * lowData[i];
      fullEnergy += fullData[i] * fullData[i];
    }
    if (fullEnergy <= 1e-8) return 0;
    return Math.min(1, Math.max(0, lowEnergy / fullEnergy));
  } catch {
    return 0.35;
  }
}

export async function analyzeAudioBlobLocally(blob: Blob): Promise<AcousticSignalStats> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
    const sampleRate = audioBuffer.sampleRate;
    const durationSec = Math.max(0.1, audioBuffer.duration);

    // Mix down to mono
    const length = audioBuffer.length;
    const mono = new Float32Array(length);
    const chCount = audioBuffer.numberOfChannels;
    for (let ch = 0; ch < chCount; ch++) {
      const data = audioBuffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        mono[i] += data[i] / chCount;
      }
    }

    const frameSize = Math.floor(sampleRate * 0.04); // 40ms frames
    const hopSize = Math.floor(sampleRate * 0.02);   // 20ms hop
    const frameRms: number[] = [];
    const f0Values: number[] = [];
    const frameZcr: number[] = [];

    for (let pos = 0; pos + frameSize <= length; pos += hopSize) {
      const rms = computeRms(mono, pos, frameSize);
      frameRms.push(rms);
      const zcr = zeroCrossingRate(mono, pos, frameSize);
      frameZcr.push(zcr);
    }

    const totalFrames = Math.max(1, frameRms.length);
    const avgAmplitude = frameRms.reduce((a, b) => a + b, 0) / totalFrames;
    const maxRms = Math.max(...frameRms, 0.001);
    const activeThreshold = Math.max(0.008, avgAmplitude * 0.42, maxRms * 0.1);

    const activeRms: number[] = [];
    let firstActive = -1;
    let lastActive = -1;

    for (let i = 0; i < frameRms.length; i++) {
      if (frameRms[i] >= activeThreshold) {
        if (firstActive === -1) firstActive = i;
        lastActive = i;
        activeRms.push(frameRms[i]);
        const pos = i * hopSize;
        const f0 = estimateFrameF0(mono, pos, frameSize, sampleRate);
        if (f0 !== null) {
          f0Values.push(f0);
        }
      }
    }

    const voicedRatio = activeRms.length / totalFrames;

    // Amplitude stability (1 - clamped coefficient of variation of active frames)
    let amplitudeStability = 0.4;
    if (activeRms.length > 2) {
      const meanA = activeRms.reduce((a, b) => a + b, 0) / activeRms.length;
      const varA = activeRms.reduce((s, v) => s + (v - meanA) ** 2, 0) / activeRms.length;
      const cvA = meanA > 0 ? Math.sqrt(varA) / meanA : 1;
      amplitudeStability = Math.max(0.1, Math.min(0.98, 1 - cvA * 0.72));
    }

    // Compare first half vs second half stability
    const halfIdx = Math.floor(frameRms.length / 2);
    const calcHalfStability = (slice: number[]): number => {
      const active = slice.filter((v) => v >= activeThreshold);
      if (active.length < 2) return 0.35;
      const m = active.reduce((a, b) => a + b, 0) / active.length;
      const sd = Math.sqrt(active.reduce((s, v) => s + (v - m) ** 2, 0) / active.length);
      return Math.max(0.1, Math.min(0.98, 1 - (m > 0 ? sd / m : 1) * 0.72));
    };
    const firstHalfStability = calcHalfStability(frameRms.slice(0, halfIdx));
    const secondHalfStability = calcHalfStability(frameRms.slice(halfIdx));

    // F0 stats
    let f0MeanHz: number | null = null;
    let f0MinHz: number | null = null;
    let f0MaxHz: number | null = null;
    let f0Stability = 0.5;

    if (f0Values.length >= 3) {
      const sorted = [...f0Values].sort((a, b) => a - b);
      // Trim extreme 10% outliers for conservative robust estimate
      const lo = Math.floor(sorted.length * 0.1);
      const hi = Math.max(lo + 1, Math.ceil(sorted.length * 0.9));
      const trimmed = sorted.slice(lo, hi);
      f0MeanHz = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
      f0MinHz = trimmed[0];
      f0MaxHz = trimmed[trimmed.length - 1];
      const sdF0 = Math.sqrt(
        trimmed.reduce((s, v) => s + (v - f0MeanHz!) ** 2, 0) / trimmed.length
      );
      const cvF0 = f0MeanHz > 0 ? sdF0 / f0MeanHz : 0.4;
      f0Stability = Math.max(0.15, Math.min(0.98, 1 - cvF0 * 2.2));
    }

    // Internal pauses & breath noise candidates
    let pauseCount = 0;
    let pauseFrames = 0;
    let breathNoiseCandidates = 0;
    if (firstActive !== -1 && lastActive > firstActive) {
      let inPause = false;
      let pauseLen = 0;
      let pauseHasBreathLikeNoise = false;
      for (let i = firstActive; i <= lastActive; i++) {
        if (frameRms[i] < activeThreshold) {
          pauseFrames++;
          if (!inPause) {
            inPause = true;
            pauseLen = 1;
            pauseHasBreathLikeNoise = false;
          } else {
            pauseLen++;
          }
          // Non-periodic subtle noise candidate inside internal pause
          if (frameRms[i] > 0.0025 && frameZcr[i] > 0.14) {
            pauseHasBreathLikeNoise = true;
          }
        } else if (inPause) {
          if (pauseLen >= 6) {
            // >= 120ms silence
            pauseCount++;
            if (pauseHasBreathLikeNoise) breathNoiseCandidates++;
          }
          inPause = false;
          pauseLen = 0;
        }
      }
    }
    const spanFrames = Math.max(1, lastActive - firstActive + 1);
    const pauseRatio = firstActive !== -1 ? pauseFrames / spanFrames : 1;

    // Acoustic attack / onset detection
    let attackCount = 0;
    let cooldown = 0;
    const attackDelta = Math.max(0.006, activeThreshold * 0.45);
    for (let i = 1; i < frameRms.length; i++) {
      if (cooldown > 0) {
        cooldown--;
        continue;
      }
      if (frameRms[i] - frameRms[i - 1] >= attackDelta && frameRms[i] >= activeThreshold) {
        attackCount++;
        cooldown = 4; // 80ms refractory window
      }
    }
    const activeDuration = Math.max(0.4, (spanFrames * hopSize) / sampleRate);
    const attackRatePerSec = attackCount / activeDuration;

    const lowFreqRatio = await computeLowFreqEnergyRatio(audioBuffer);

    return {
      durationSec,
      avgAmplitude,
      amplitudeStability,
      lowFreqRatio,
      f0MeanHz,
      f0MinHz,
      f0MaxHz,
      f0Stability,
      voicedRatio,
      pauseCount,
      pauseRatio,
      attackCount,
      attackRatePerSec,
      breathNoiseCandidates,
      firstHalfStability,
      secondHalfStability,
    };
  } finally {
    await ctx.close().catch(() => {});
  }
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error || new Error('Falha ao ler áudio gravado'));
    reader.readAsDataURL(blob);
  });
}
