export class VocalMetronome {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private nextBeatTime = 0;
  private beatIndex = 0;
  private bpm = 60;
  private isRunning = false;
  private onBeatCallback?: (beatInBar: number) => void;

  setBpm(bpm: number) {
    this.bpm = Math.max(40, Math.min(160, Math.round(bpm)));
  }

  start(bpm: number, onBeat?: (beatInBar: number) => void) {
    this.stop();
    this.setBpm(bpm);
    this.onBeatCallback = onBeat;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.beatIndex = 0;
    this.nextBeatTime = this.ctx.currentTime + 0.04;
    this.isRunning = true;

    const schedule = () => {
      if (!this.isRunning || !this.ctx) return;
      while (this.nextBeatTime < this.ctx.currentTime + 0.12) {
        const beatInBar = this.beatIndex % 4;
        this.triggerClick(this.nextBeatTime, beatInBar === 0);
        const delayMs = Math.max(0, (this.nextBeatTime - this.ctx.currentTime) * 1000);
        const capturedBeat = beatInBar;
        window.setTimeout(() => {
          if (this.isRunning) this.onBeatCallback?.(capturedBeat);
        }, delayMs);

        this.nextBeatTime += 60 / this.bpm;
        this.beatIndex++;
      }
      this.timerId = window.setTimeout(schedule, 30);
    };
    schedule();
  }

  private triggerClick(time: number, accent: boolean) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 880 : 620, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(accent ? 0.18 : 0.1, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(time);
    osc.stop(time + 0.065);
  }

  stop() {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
