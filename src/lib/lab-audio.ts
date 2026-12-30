// Sound is opt-in and shared between lesson embeds and the lab page.
let context: AudioContext | undefined;
let muted = true;

function tone(hz: number, duration: number, end = hz) {
  if (muted || !context) return;
  const now = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.frequency.setValueAtTime(hz, now);
  osc.frequency.exponentialRampToValueAtTime(end, now + duration);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const labAudio = {
  isMuted: () => muted,
  toggleMute() {
    if (muted) {
      try {
        context ??= new AudioContext();
        void context.resume().catch(() => {});
      } catch {
        return true;
      }
    }
    muted = !muted;
    tone(550, 0.12, 830);
    return muted;
  },
  click: () => tone(620, 0.05),
  rodStep: () => tone(350, 0.04),
  fissionTick: () => tone(340, 0.28, 45),
  decayPop: () => tone(1000, 0.04),
  scram: () => tone(540, 0.5, 90),
};
