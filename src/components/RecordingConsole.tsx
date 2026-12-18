import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, XCircle, Play, Pause, Volume2, AlertTriangle } from 'lucide-react';
import { VocalMetronome } from '../lib/metronome';

interface RecordingConsoleProps {
  isRecording: boolean;
  onRecordingStateChange: (recording: boolean) => void;
  onRecordingComplete: (blob: Blob, durationSec: number, mimeType: string) => void;
  suggestedDurationSec?: number;
  hasBpmControl?: boolean;
  bpm: number;
  onBpmChange: (bpm: number) => void;
  disabledReason?: string;
}

export const RecordingConsole: React.FC<RecordingConsoleProps> = ({
  isRecording,
  onRecordingStateChange,
  onRecordingComplete,
  suggestedDurationSec,
  hasBpmControl,
  bpm,
  onBpmChange,
  disabledReason,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [metronomeOn, setMetronomeOn] = useState(false);
  const [activeBeat, setActiveBeat] = useState<number>(-1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const cancelledRef = useRef<boolean>(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const metronomeRef = useRef<VocalMetronome | null>(null);

  useEffect(() => {
    metronomeRef.current = new VocalMetronome();

    let permissionStatus: PermissionStatus | null = null;
    const handlePermChange = () => {
      if (permissionStatus?.state === 'granted') {
        setErrorMsg(null);
      }
    };
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then((status) => {
          permissionStatus = status;
          status.addEventListener('change', handlePermChange);
        })
        .catch(() => {});
    }

    return () => {
      permissionStatus?.removeEventListener('change', handlePermChange);
      cleanupCapture();
      metronomeRef.current?.stop();
      if (lastPreviewUrl) URL.revokeObjectURL(lastPreviewUrl);
    };
  }, []);

  useEffect(() => {
    if (metronomeOn && metronomeRef.current) {
      metronomeRef.current.setBpm(bpm);
    }
  }, [bpm, metronomeOn]);

  const toggleMetronome = () => {
    if (!metronomeRef.current) return;
    if (metronomeOn) {
      metronomeRef.current.stop();
      setMetronomeOn(false);
      setActiveBeat(-1);
    } else {
      setMetronomeOn(true);
      metronomeRef.current.start(bpm, (beat) => setActiveBeat(beat));
    }
  };

  const cleanupCapture = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  };

  const drawWaveform = () => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.fftSize;
    const floatArray =
      typeof analyser.getFloatTimeDomainData === 'function'
        ? new Float32Array(bufferLength)
        : null;
    const byteArray = floatArray ? null : new Uint8Array(bufferLength);
    const visualGain = 12;

    const render = () => {
      if (!analyserRef.current) return;

      if (floatArray) {
        analyser.getFloatTimeDomainData(floatArray);
      } else if (byteArray) {
        analyser.getByteTimeDomainData(byteArray);
      }

      // Remove residual DC offset from the microphone driver for centered visual rendering
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += floatArray ? floatArray[i] : (byteArray![i] - 128) / 128.0;
      }
      const dcOffset = sum / bufferLength;

      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;
      const maxAmpPx = Math.max(4, midY - 2);
      ctx.clearRect(0, 0, width, height);

      // Subtle center baseline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      // Waveform stroke in warm copper/peach (visual-only amplification via tanh)
      ctx.strokeStyle = '#d48655';
      ctx.lineWidth = 2.2;
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const raw = (floatArray ? floatArray[i] : (byteArray![i] - 128) / 128.0) - dcOffset;
        const scaled = Math.tanh(raw * visualGain);
        const y = midY + scaled * maxAmpPx;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.lineTo(width, midY);
      ctx.stroke();

      rafRef.current = requestAnimationFrame(render);
    };
    render();
  };

  const startRecording = async () => {
    if (disabledReason || isRecording) return;
    setErrorMsg(null);
    cancelledRef.current = false;

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        'Captura de microfone indisponível neste navegador ou contexto. Experimente abrir o aplicativo em uma nova aba.'
      );
      return;
    }

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
      } catch (constraintErr) {
        const errName = constraintErr instanceof Error ? constraintErr.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          throw constraintErr;
        }
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume().catch(() => {});
      }
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      analyserRef.current = analyser;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenMime =
        preferredTypes.find((t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) ||
        '';

      const createRecorder = (): MediaRecorder => {
        if (chosenMime) {
          try {
            return new MediaRecorder(stream, {
              mimeType: chosenMime,
              audioBitsPerSecond: 32000,
            });
          } catch {
            try {
              return new MediaRecorder(stream, { mimeType: chosenMime });
            } catch {
              return new MediaRecorder(stream);
            }
          }
        }
        try {
          return new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
        } catch {
          return new MediaRecorder(stream);
        }
      };

      const recorder = createRecorder();
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const durationSec = Math.max(0.2, (Date.now() - startTimeRef.current) / 1000);
        const mimeType = recorder.mimeType || chosenMime || 'audio/webm';
        const wasCancelled = cancelledRef.current;
        const blob = new Blob(chunksRef.current, { type: mimeType });
        cleanupCapture();
        onRecordingStateChange(false);

        if (!wasCancelled && blob.size > 0) {
          if (lastPreviewUrl) URL.revokeObjectURL(lastPreviewUrl);
          const url = URL.createObjectURL(blob);
          setLastPreviewUrl(url);
          onRecordingComplete(blob, durationSec, mimeType);
        }
      };

      startTimeRef.current = Date.now();
      setElapsedSec(0);
      recorder.start(250);
      onRecordingStateChange(true);

      timerRef.current = window.setInterval(() => {
        setElapsedSec((Date.now() - startTimeRef.current) / 1000);
      }, 100);

      requestAnimationFrame(drawWaveform);
    } catch (err) {
      cleanupCapture();
      onRecordingStateChange(false);
      const errName = err instanceof Error ? err.name : '';
      const errDetail = err instanceof Error ? err.message.toLowerCase() : '';

      let permState: PermissionState | 'unknown' = 'unknown';
      try {
        if (navigator.permissions?.query) {
          const st = await navigator.permissions.query({ name: 'microphone' as PermissionName });
          permState = st.state;
        }
      } catch {
        // Ignore unsupported permissions query
      }

      let msg = 'Não foi possível acessar o microfone neste dispositivo.';
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
        if (errDetail.includes('policy') || errDetail.includes('feature')) {
          msg =
            'O painel de visualização bloqueou temporariamente o microfone após a atualização. Recarregue o preview (↻) ou abra em uma nova aba.';
        } else if (permState === 'granted') {
          msg =
            'O navegador liberou o site, mas o sistema (Windows/antivírus) ou o quadro do preview bloqueou o microfone. Recarregue o preview ou verifique Privacidade > Microfone no Windows.';
        } else if (permState === 'prompt' || errDetail.includes('dismiss')) {
          msg =
            'A solicitação de microfone foi fechada automaticamente após a atualização. Clique em "Tentar novamente" ou recarregue o preview (↻).';
        } else {
          msg =
            'Permissão de microfone bloqueada neste contexto. Verifique o cadeado na barra de endereço (permitir Microfone), recarregue o preview (↻) ou abra em uma nova aba.';
        }
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        msg = 'Nenhum microfone conectado foi detectado neste dispositivo.';
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        msg =
          'O microfone está ocupado por outra aba ou aplicativo. Feche a outra captura e tente novamente.';
      }
      setErrorMsg(msg);
    }
  };

  const finishRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      cancelledRef.current = false;
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      cancelledRef.current = true;
      mediaRecorderRef.current.stop();
    } else {
      cleanupCapture();
      onRecordingStateChange(false);
    }
    setElapsedSec(0);
  };

  const togglePreview = () => {
    if (!lastPreviewUrl) return;
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio(lastPreviewUrl);
      previewAudioRef.current.onended = () => setIsPlayingPreview(false);
    } else if (previewAudioRef.current.src !== lastPreviewUrl) {
      previewAudioRef.current.src = lastPreviewUrl;
    }

    if (isPlayingPreview) {
      previewAudioRef.current.pause();
      setIsPlayingPreview(false);
    } else {
      previewAudioRef.current.play().then(() => setIsPlayingPreview(true)).catch(() => {});
    }
  };

  const formatClock = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = Math.floor(sec % 60);
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <section className="mg-card sticky bottom-3 z-30 rounded-[1.35rem] border-[#d48655]/25 p-3.5 shadow-2xl sm:p-4">
      {/* Top Action Row: closest to the text being read */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {!isRecording ? (
            <button
              type="button"
              disabled={Boolean(disabledReason)}
              onClick={startRecording}
              className="mg-btn-press inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#d48655] px-4 py-2.5 text-xs font-bold text-[#1a0d06] shadow-lg shadow-[#d48655]/25 hover:bg-[#e09362] disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
            >
              <Mic className="h-4 w-4" />
              <span>GRAVAR TENTATIVA</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={finishRecording}
                className="mg-btn-press inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#d48655] px-4 py-2.5 text-xs font-bold text-[#1a0d06] hover:bg-[#e09362] sm:text-sm"
              >
                <Square className="h-4 w-4 fill-current" />
                <span>Finalizar e analisar</span>
              </button>
              <button
                type="button"
                onClick={cancelRecording}
                className="mg-btn-press inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-[#f7f3ee]/85 hover:bg-white/10"
              >
                <XCircle className="h-4 w-4" />
                <span>Cancelar</span>
              </button>
            </>
          )}

          {!isRecording && lastPreviewUrl && (
            <button
              type="button"
              onClick={togglePreview}
              className="mg-btn-press inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-white/12 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-[#f7f3ee] hover:bg-white/10"
            >
              {isPlayingPreview ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlayingPreview ? 'Pausar áudio' : 'Ouvir gravação'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasBpmControl && (
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#071020]/75 px-2.5 py-1.5">
              <span className="text-[11px] font-semibold text-[#f7f3ee]/75">Metrônomo</span>
              <input
                type="range"
                min={40}
                max={160}
                step={5}
                value={bpm}
                onChange={(e) => onBpmChange(Number(e.target.value))}
                aria-label="BPM do metrônomo"
                className="h-1.5 w-20 accent-[#d48655]"
              />
              <span className="tabular-nums text-[11px] font-bold text-[#f5cfb6]">{bpm} BPM</span>
              <button
                type="button"
                onClick={toggleMetronome}
                className={`mg-btn-press inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  metronomeOn
                    ? 'bg-[#d48655] text-[#1a0d06]'
                    : 'border border-white/15 bg-white/5 text-[#f7f3ee]/85 hover:bg-white/10'
                }`}
              >
                <Volume2 className="h-3 w-3" />
                <span>{metronomeOn ? 'Parar' : 'Tocar'}</span>
              </button>
              {metronomeOn && (
                <div className="flex items-center gap-1" aria-hidden="true">
                  {[0, 1, 2, 3].map((b) => (
                    <span
                      key={b}
                      className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                        activeBeat === b ? 'bg-[#d48655] opacity-100' : 'bg-white/20 opacity-40'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="text-right">
            <div className="text-[10px] font-bold tracking-widest text-[#f5cfb6]/75 uppercase">
              GRAVAÇÃO DA TENTATIVA
            </div>
            <div className="tabular-nums text-xs font-bold text-[#f7f3ee]">
              <span className="text-[#f5cfb6]">
                {isRecording ? 'Gravando' : lastPreviewUrl ? 'Pronta' : 'Livre'}
              </span>
              <span className="mx-1.5 text-white/30">·</span>
              <span>
                {formatClock(elapsedSec)}
                {suggestedDurationSec ? ` / ${formatClock(suggestedDurationSec)}` : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Live Waveform */}
      <div className="mt-2.5 overflow-hidden rounded-xl border border-white/10 bg-[#050c19]/85 px-2.5 py-1.5">
        <canvas
          ref={canvasRef}
          width={680}
          height={44}
          className="h-[44px] w-full rounded-lg bg-[#071020]/60"
        />
      </div>

      {errorMsg && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-2.5 text-xs text-amber-200">
          <div className="flex items-start gap-2 flex-1 min-w-[220px]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>{errorMsg}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={startRecording}
              className="mg-btn-press rounded-lg border border-amber-300/40 bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-100 hover:bg-amber-400/25"
            >
              Tentar novamente
            </button>
            <a
              href={typeof window !== 'undefined' ? window.location.href : '/'}
              target="_blank"
              rel="noopener noreferrer"
              className="mg-btn-press rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-[#f5cfb6] hover:bg-white/10"
            >
              Abrir em nova aba
            </a>
          </div>
        </div>
      )}

      {disabledReason && (
        <div className="mt-2.5 rounded-xl border border-white/12 bg-white/5 p-2.5 text-xs text-[#f5cfb6]">
          {disabledReason}
        </div>
      )}
    </section>
  );
};
