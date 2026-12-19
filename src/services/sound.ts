/** Gentle sound effects generated with the Web Audio API (no audio files needed, works offline). */

let ctx: AudioContext | null = null;

export function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) {
    // On iPad and iPhone, Web Audio is silent while the ring switch is on unless the page asks for playback audio.
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) {
      try {
        session.type = 'playback';
      } catch {
        /* not supported */
      }
    }
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, duration: number, volume: number, type: OscillatorType = 'sine') {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.25 * volume), t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export const sounds = {
  /** Soft rising chime for a correct answer */
  correct(volume: number) {
    tone(659.25, 0, 0.35, volume); // E5
    tone(783.99, 0.1, 0.4, volume); // G5
    tone(1046.5, 0.2, 0.6, volume * 0.8); // C6
  },
  /** Very soft, neutral "hmm" for a try-again (never harsh) */
  tryAgain(volume: number) {
    tone(392, 0, 0.25, volume * 0.5, 'triangle');
    tone(349.23, 0.12, 0.3, volume * 0.4, 'triangle');
  },
  /** Tiny tick when counting an object */
  tap(volume: number, step = 0) {
    tone(523.25 + step * 40, 0, 0.15, volume * 0.5, 'triangle');
  },
  /** Celebration at the end of an activity */
  fanfare(volume: number) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.5, volume * 0.8));
  },
  unlock() {
    audio();
  },
};
