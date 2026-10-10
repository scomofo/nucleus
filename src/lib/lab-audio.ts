/** Lightweight WebAudio helper for lab UI feedback. */
class LabAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private init(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx?.state === "suspended") this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  private blip(freq: number, dur: number, type: OscillatorType = "sine", gain = 0.08) {
    const ctx = this.init();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(gain, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur);
    } catch {
      /* ignore */
    }
  }

  click() {
    this.blip(880, 0.04, "sine", 0.05);
  }

  rodStep() {
    this.blip(420, 0.05, "triangle", 0.04);
  }

  fissionTick() {
    this.blip(220, 0.12, "sawtooth", 0.1);
    setTimeout(() => this.blip(140, 0.18, "sine", 0.06), 80);
  }

  decayPop() {
    this.blip(1100, 0.06, "sine", 0.045);
  }

  scram() {
    const ctx = this.init();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.35);
      g.gain.setValueAtTime(0.25, now);
      g.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } catch {
      /* ignore */
    }
  }

  alarm() {
    this.blip(880, 0.08, "sine", 0.12);
    setTimeout(() => this.blip(660, 0.1, "sine", 0.1), 90);
  }
}

export const labAudio = new LabAudio();
