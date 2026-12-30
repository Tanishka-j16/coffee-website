/**
 * Procedural Web Audio ambient soundscape (ice chime + filtered cold pour bed).
 * 100% browser-synthesized (no external or copyrighted audio files) and muted by default.
 */

class SparkSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private pourGain: GainNode | null = null;
  private enabled = false;

  public toggle(nextEnabled: boolean): void {
    this.enabled = nextEnabled;
    if (nextEnabled) {
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(0.28, this.ctx.currentTime + 0.35);
      }
      this.playIceChime();
    } else if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.2);
    }
  }

  public setPourActivity(intensity: number): void {
    if (!this.enabled || !this.pourGain || !this.ctx) return;
    const clamped = Math.max(0, Math.min(1, intensity));
    this.pourGain.gain.setTargetAtTime(0.04 + clamped * 0.14, this.ctx.currentTime, 0.12);
  }

  public playIceChime(): void {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const freqs = [1760, 2637];
    freqs.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.04);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.08 / (idx + 1), now + idx * 0.04 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 0.45);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.5);
    });
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.pourGain = null;
    }
  }

  private ensureContext(): void {
    if (this.ctx || typeof window === 'undefined') return;
    const win = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    // Subtle filtered pink-ish noise bed suggesting chilled espresso atmosphere
    const sampleCount = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < sampleCount; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      channel[i] = lastOut * 1.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.8;

    const pourGain = ctx.createGain();
    pourGain.gain.value = 0.04;

    noise.connect(filter);
    filter.connect(pourGain);
    pourGain.connect(master);
    noise.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.pourGain = pourGain;
  }
}

export const soundEngine = new SparkSoundEngine();
