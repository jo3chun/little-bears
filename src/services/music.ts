/**
 * Little Bears music engine. Every instrument and sound is synthesised with the Web Audio API,
 * so nothing is downloaded, it works offline, and no recorded or copyrighted music is used.
 * Sounds only ever start from a tap.
 */
import { audio } from './sound';

export type Instrument =
  | 'piano'
  | 'xylophone'
  | 'bells'
  | 'guitar'
  | 'violin'
  | 'flute'
  | 'trumpet'
  | 'drum'
  | 'tambourine'
  | 'maracas'
  | 'clap';

export type Sfx = 'bird' | 'bee' | 'owl' | 'frog' | 'duck' | 'cow' | 'clock' | 'doorbell' | 'rain' | 'horn';

export type SoundId = Instrument | Sfx;

/** One sound in a cue. Times are in beats. `n` is the note in semitones from middle C. */
export interface NoteEvent {
  s: SoundId;
  n?: number;
  at: number;
  d?: number;
  v?: number;
  /** Which picture on screen lights up while this sound plays */
  slot?: number;
}

export interface Cue {
  bpm: number;
  events: NoteEvent[];
}

export const instrumentIds: Instrument[] = ['piano', 'xylophone', 'bells', 'guitar', 'violin', 'flute', 'trumpet', 'drum', 'tambourine', 'maracas'];
export const sfxIds: Sfx[] = ['bird', 'bee', 'owl', 'frog', 'duck', 'cow', 'clock', 'doorbell', 'rain', 'horn'];
export const percussion: Instrument[] = ['drum', 'tambourine', 'maracas', 'clap'];
export const isInstrument = (s: string): s is Instrument => (instrumentIds as string[]).includes(s) || s === 'clap';

export const freqOf = (n: number) => 261.6256 * Math.pow(2, n / 12);

/* ---------------- building blocks ---------------- */

let noise: AudioBuffer | null = null;
function noiseBuffer(ac: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === ac.sampleRate) return noise;
  const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  noise = b;
  return b;
}

let bus: { ac: AudioContext; input: GainNode } | null = null;
/** Shared output with a gentle limiter so chords and drums never get harsh. */
function output(ac: AudioContext): GainNode {
  if (bus && bus.ac === ac) return bus.input;
  const input = ac.createGain();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 12;
  comp.ratio.value = 6;
  comp.attack.value = 0.003;
  comp.release.value = 0.2;
  input.connect(comp).connect(ac.destination);
  bus = { ac, input };
  return input;
}

const ramp = (p: AudioParam, t: number, v: number) => p.exponentialRampToValueAtTime(Math.max(0.0001, v), t);

function osc(ac: AudioContext, type: OscillatorType, f: number, t0: number, t1: number, dest: AudioNode, gain = 1): OscillatorNode {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (gain !== 1) {
    const g = ac.createGain();
    g.gain.value = gain;
    o.connect(g).connect(dest);
  } else o.connect(dest);
  o.start(t0);
  o.stop(t1);
  return o;
}

/** A gain node with an attack-decay envelope. */
function envelope(ac: AudioContext, dest: AudioNode, t0: number, peak: number, attack: number, decay: number): GainNode {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  ramp(g.gain, t0 + attack, peak);
  ramp(g.gain, t0 + attack + decay, 0.0001);
  g.connect(dest);
  return g;
}

/** Attack, hold for the note length, then release. */
function sustain(ac: AudioContext, dest: AudioNode, t0: number, peak: number, attack: number, hold: number, release: number): GainNode {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  ramp(g.gain, t0 + attack, peak);
  g.gain.setValueAtTime(peak, t0 + Math.max(attack, hold));
  ramp(g.gain, t0 + Math.max(attack, hold) + release, 0.0001);
  g.connect(dest);
  return g;
}

function noiseBurst(ac: AudioContext, dest: AudioNode, t0: number, dur: number, filter: BiquadFilterType, freq: number, q: number, peak: number, attack = 0.002) {
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac);
  const f = ac.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = envelope(ac, dest, t0, peak, attack, dur);
  src.connect(f).connect(g);
  src.start(t0, Math.random() * 1.5);
  src.stop(t0 + attack + dur + 0.05);
}

function vibrato(ac: AudioContext, o: OscillatorNode, t0: number, t1: number, rate: number, depthHz: number, delay = 0.15) {
  const lfo = ac.createOscillator();
  lfo.frequency.value = rate;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(depthHz, t0 + delay + 0.2);
  lfo.connect(g).connect(o.frequency);
  lfo.start(t0);
  lfo.stop(t1);
}

const plucks = new Map<string, AudioBuffer>();
/** Plucked string (Karplus-Strong), computed once per note. */
function pluck(ac: AudioContext, f: number): AudioBuffer {
  const key = `${ac.sampleRate}-${f.toFixed(2)}`;
  const hit = plucks.get(key);
  if (hit) return hit;
  const sr = ac.sampleRate;
  const len = Math.floor(sr * 1.8);
  const buf = ac.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const period = sr / f;
  const N = Math.max(2, Math.floor(period));
  const frac = period - N;
  let last = 0;
  for (let i = 0; i < N; i++) {
    const r = Math.random() * 2 - 1;
    last = last * 0.5 + r * 0.5; // softer, rounder pick
    d[i] = last;
  }
  const damp = 0.996;
  for (let i = N; i < len; i++) {
    const a = d[i - N];
    const b = d[i - N - 1] ?? a;
    d[i] = damp * ((1 - frac) * 0.5 * (a + b) + frac * b);
  }
  plucks.set(key, buf);
  return buf;
}

/* ---------------- voices ---------------- */

type Voice = (ac: AudioContext, dest: AudioNode, t0: number, n: number, dur: number, v: number) => void;

const voices: Record<SoundId, Voice> = {
  piano(ac, dest, t0, n, dur, v) {
    const f = freqOf(n);
    const len = Math.max(1.2, dur + 0.6);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(9000, f * 9), t0);
    ramp(lp.frequency, t0 + len, Math.min(4000, f * 2.5));
    const g = envelope(ac, lp, t0, 0.42 * v, 0.004, len);
    lp.connect(dest);
    osc(ac, 'triangle', f, t0, t0 + len + 0.1, g);
    osc(ac, 'sine', f * 2, t0, t0 + len + 0.1, g, 0.35);
    const o3 = osc(ac, 'sine', f, t0, t0 + len + 0.1, g, 0.5);
    o3.detune.value = 6;
    noiseBurst(ac, dest, t0, 0.02, 'bandpass', 3000, 1, 0.04 * v);
  },
  xylophone(ac, dest, t0, n, _dur, v) {
    const f = freqOf(n + 12);
    const g1 = envelope(ac, dest, t0, 0.5 * v, 0.002, 0.7);
    osc(ac, 'sine', f, t0, t0 + 0.8, g1);
    const g2 = envelope(ac, dest, t0, 0.18 * v, 0.001, 0.12);
    osc(ac, 'sine', f * 3.93, t0, t0 + 0.2, g2);
    const g3 = envelope(ac, dest, t0, 0.07 * v, 0.001, 0.06);
    osc(ac, 'sine', f * 9.2, t0, t0 + 0.1, g3);
  },
  bells(ac, dest, t0, n, _dur, v) {
    const f = freqOf(n + 12);
    [
      [1, 0.32, 2.4],
      [2.76, 0.14, 1.4],
      [5.4, 0.07, 0.8],
      [8.93, 0.035, 0.4],
    ].forEach(([m, a, d]) => {
      const g = envelope(ac, dest, t0, a * v, 0.002, d);
      osc(ac, 'sine', f * m, t0, t0 + d + 0.1, g);
    });
  },
  guitar(ac, dest, t0, n, _dur, v) {
    const src = ac.createBufferSource();
    src.buffer = pluck(ac, freqOf(n - 12));
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    const g = ac.createGain();
    g.gain.value = 0.9 * v;
    src.connect(lp).connect(g).connect(dest);
    src.start(t0);
  },
  violin(ac, dest, t0, n, dur, v) {
    const f = freqOf(n);
    const hold = Math.max(0.35, dur);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;
    lp.Q.value = 1.2;
    const body = ac.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 1100;
    body.gain.value = 5;
    const g = sustain(ac, body, t0, 0.17 * v, 0.12, hold, 0.25);
    body.connect(lp).connect(dest);
    const end = t0 + hold + 0.4;
    const a = osc(ac, 'sawtooth', f, t0, end, g);
    const b = osc(ac, 'sawtooth', f, t0, end, g, 0.7);
    b.detune.value = 7;
    vibrato(ac, a, t0, end, 5.6, f * 0.007);
    vibrato(ac, b, t0, end, 5.6, f * 0.007);
  },
  flute(ac, dest, t0, n, dur, v) {
    const f = freqOf(n + 12);
    const hold = Math.max(0.3, dur);
    const end = t0 + hold + 0.3;
    const g = sustain(ac, dest, t0, 0.3 * v, 0.07, hold, 0.18);
    const o = osc(ac, 'sine', f, t0, end, g);
    osc(ac, 'sine', f * 2, t0, end, g, 0.1);
    vibrato(ac, o, t0, end, 5, f * 0.006, 0.2);
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac);
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f * 2;
    bp.Q.value = 1.5;
    const ng = sustain(ac, dest, t0, 0.05 * v, 0.04, hold, 0.15);
    src.connect(bp).connect(ng);
    src.start(t0);
    src.stop(end);
  },
  trumpet(ac, dest, t0, n, dur, v) {
    const f = freqOf(n);
    const hold = Math.max(0.3, dur);
    const end = t0 + hold + 0.3;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 2;
    lp.frequency.setValueAtTime(500, t0);
    lp.frequency.linearRampToValueAtTime(3200, t0 + 0.05);
    lp.frequency.linearRampToValueAtTime(2000, t0 + 0.25);
    lp.connect(dest);
    const g = sustain(ac, lp, t0, 0.2 * v, 0.04, hold, 0.12);
    const o = osc(ac, 'sawtooth', f, t0, end, g);
    vibrato(ac, o, t0, end, 5.5, f * 0.004, 0.3);
  },
  drum(ac, dest, t0, n, _dur, v) {
    const o = ac.createOscillator();
    o.type = 'sine';
    const base = 55 * Math.pow(2, (n || 0) / 12);
    o.frequency.setValueAtTime(base * 3, t0);
    ramp(o.frequency, t0 + 0.18, base);
    const g = envelope(ac, dest, t0, 0.95 * v, 0.003, 0.45);
    o.connect(g);
    o.start(t0);
    o.stop(t0 + 0.55);
    noiseBurst(ac, dest, t0, 0.06, 'lowpass', 1200, 0.7, 0.25 * v);
  },
  tambourine(ac, dest, t0, _n, _dur, v) {
    [0, 0.018, 0.04].forEach((dt, i) => noiseBurst(ac, dest, t0 + dt, 0.22 - i * 0.04, 'bandpass', 8500, 1.4, (0.5 - i * 0.12) * v));
    noiseBurst(ac, dest, t0, 0.3, 'highpass', 7000, 0.7, 0.18 * v);
    const g = envelope(ac, dest, t0, 0.05 * v, 0.001, 0.15);
    osc(ac, 'square', 4200, t0, t0 + 0.2, g);
  },
  maracas(ac, dest, t0, _n, _dur, v) {
    noiseBurst(ac, dest, t0, 0.09, 'bandpass', 5200, 1.6, 0.55 * v, 0.012);
  },
  clap(ac, dest, t0, _n, _dur, v) {
    [0, 0.011, 0.023].forEach((dt) => noiseBurst(ac, dest, t0 + dt, 0.025, 'bandpass', 1300, 0.9, 0.7 * v));
    noiseBurst(ac, dest, t0 + 0.03, 0.16, 'bandpass', 1500, 0.8, 0.35 * v);
  },

  /* ---- everyday and animal sounds ---- */
  bird(ac, dest, t0, _n, _dur, v) {
    const chirp = (t: number, f0: number, f1: number, d: number) => {
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t);
      ramp(o.frequency, t + d, f1);
      const g = envelope(ac, dest, t, 0.22 * v, 0.008, d);
      o.connect(g);
      o.start(t);
      o.stop(t + d + 0.05);
    };
    chirp(t0, 2600, 4200, 0.08);
    chirp(t0 + 0.13, 2600, 4400, 0.08);
    for (let i = 0; i < 5; i++) chirp(t0 + 0.38 + i * 0.06, 4300, 3100, 0.045);
    chirp(t0 + 0.8, 3000, 4600, 0.12);
  },
  bee(ac, dest, t0, _n, _dur, v) {
    const end = t0 + 1.5;
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(205, t0);
    const lfo = ac.createOscillator();
    lfo.frequency.value = 3;
    const lg = ac.createGain();
    lg.gain.value = 14;
    lfo.connect(lg).connect(o.frequency);
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 700;
    bp.Q.value = 1.4;
    const g = sustain(ac, dest, t0, 0.32 * v, 0.25, 1.1, 0.35);
    const trem = ac.createGain();
    trem.gain.value = 0.75;
    const am = ac.createOscillator();
    am.frequency.value = 22;
    const amg = ac.createGain();
    amg.gain.value = 0.25;
    am.connect(amg).connect(trem.gain);
    o.connect(bp).connect(trem).connect(g);
    [o, lfo, am].forEach((x) => {
      x.start(t0);
      x.stop(end);
    });
  },
  owl(ac, dest, t0, _n, _dur, v) {
    const hoo = (t: number, d: number) => {
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(410, t);
      o.frequency.linearRampToValueAtTime(360, t + d);
      const g = sustain(ac, dest, t, 0.38 * v, 0.06, d, 0.12);
      o.connect(g);
      osc(ac, 'triangle', 410, t, t + d + 0.2, g, 0.15);
      o.start(t);
      o.stop(t + d + 0.2);
    };
    hoo(t0, 0.45);
    hoo(t0 + 0.75, 0.18);
    hoo(t0 + 1.0, 0.55);
  },
  frog(ac, dest, t0, _n, _dur, v) {
    const ribbit = (t: number) => {
      const o = ac.createOscillator();
      o.type = 'square';
      o.frequency.setValueAtTime(150, t);
      o.frequency.linearRampToValueAtTime(190, t + 0.22);
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      const am = ac.createGain();
      am.gain.value = 0.5;
      const lfo = ac.createOscillator();
      lfo.type = 'square';
      lfo.frequency.value = 28;
      const lg = ac.createGain();
      lg.gain.value = 0.5;
      lfo.connect(lg).connect(am.gain);
      const g = sustain(ac, dest, t, 0.4 * v, 0.02, 0.2, 0.06);
      o.connect(lp).connect(am).connect(g);
      [o, lfo].forEach((x) => {
        x.start(t);
        x.stop(t + 0.32);
      });
    };
    ribbit(t0);
    ribbit(t0 + 0.42);
  },
  duck(ac, dest, t0, _n, _dur, v) {
    const quack = (t: number) => {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(300, t);
      o.frequency.linearRampToValueAtTime(230, t + 0.18);
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 3;
      const bp2 = ac.createBiquadFilter();
      bp2.type = 'peaking';
      bp2.frequency.value = 2400;
      bp2.gain.value = 8;
      const g = sustain(ac, dest, t, 0.55 * v, 0.015, 0.14, 0.06);
      o.connect(bp).connect(bp2).connect(g);
      o.start(t);
      o.stop(t + 0.25);
    };
    quack(t0);
    quack(t0 + 0.3);
  },
  cow(ac, dest, t0, _n, _dur, v) {
    const end = t0 + 1.6;
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(118, t0);
    o.frequency.linearRampToValueAtTime(128, t0 + 0.4);
    o.frequency.linearRampToValueAtTime(96, t0 + 1.4);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 3;
    lp.frequency.setValueAtTime(250, t0);
    lp.frequency.linearRampToValueAtTime(950, t0 + 0.45);
    lp.frequency.linearRampToValueAtTime(420, t0 + 1.4);
    const g = sustain(ac, dest, t0, 0.5 * v, 0.18, 1.1, 0.35);
    o.connect(lp).connect(g);
    o.start(t0);
    o.stop(end);
  },
  clock(ac, dest, t0, _n, _dur, v) {
    for (let i = 0; i < 4; i++) {
      const t = t0 + i * 0.45;
      const tick = i % 2 === 0;
      noiseBurst(ac, dest, t, 0.018, 'bandpass', tick ? 3400 : 2100, 4, 0.7 * v);
      const g = envelope(ac, dest, t, 0.12 * v, 0.001, 0.05);
      osc(ac, 'sine', tick ? 1900 : 1300, t, t + 0.08, g);
    }
  },
  doorbell(ac, dest, t0, _n, _dur, v) {
    voices.bells(ac, dest, t0, 4, 1, v * 1.1);
    voices.bells(ac, dest, t0 + 0.6, 0, 1.5, v * 1.1);
  },
  rain(ac, dest, t0, _n, _dur, v) {
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2500;
    const g = sustain(ac, dest, t0, 0.22 * v, 0.35, 1.5, 0.5);
    src.connect(lp).connect(g);
    src.start(t0);
    src.stop(t0 + 2.5);
    for (let i = 0; i < 26; i++) {
      const t = t0 + 0.2 + Math.random() * 1.8;
      const o = ac.createOscillator();
      o.type = 'sine';
      const f = 1600 + Math.random() * 2200;
      o.frequency.setValueAtTime(f, t);
      ramp(o.frequency, t + 0.025, f * 0.5);
      const dg = envelope(ac, dest, t, 0.08 * v, 0.001, 0.03);
      o.connect(dg);
      o.start(t);
      o.stop(t + 0.05);
    }
  },
  horn(ac, dest, t0, _n, _dur, v) {
    const honk = (t: number) => {
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1700;
      lp.connect(dest);
      const g = sustain(ac, lp, t, 0.18 * v, 0.02, 0.3, 0.06);
      osc(ac, 'sawtooth', 349, t, t + 0.4, g);
      osc(ac, 'sawtooth', 440, t, t + 0.4, g);
    };
    honk(t0);
    honk(t0 + 0.45);
  },
};

/** Seconds a sound rings after it starts (for highlighting and timing). */
export function soundLength(s: SoundId, dur = 0.4): number {
  switch (s) {
    case 'bird':
      return 1;
    case 'bee':
    case 'cow':
    case 'owl':
      return 1.6;
    case 'clock':
      return 1.5;
    case 'doorbell':
    case 'rain':
      return 2.2;
    case 'frog':
    case 'duck':
    case 'horn':
      return 0.8;
    default:
      return Math.max(0.3, dur);
  }
}

/* ---------------- playing ---------------- */

export interface Playing {
  stop: () => void;
  /** How long the cue lasts, in milliseconds */
  durationMs: number;
}

let current: { gain: GainNode; timers: number[]; ac: AudioContext } | null = null;

/** Stop the cue that is playing now (never the studio's single notes). */
export function stopCue() {
  if (!current) return;
  const { gain, timers, ac } = current;
  timers.forEach((t) => window.clearTimeout(t));
  gain.gain.cancelScheduledValues(ac.currentTime);
  gain.gain.setValueAtTime(gain.gain.value, ac.currentTime);
  gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.05);
  window.setTimeout(() => gain.disconnect(), 120);
  current = null;
}

/** Seconds per beat. */
const beat = (bpm: number) => 60 / bpm;

export function cueDuration(cue: Cue): number {
  const b = beat(cue.bpm);
  return cue.events.reduce((m, e) => Math.max(m, e.at * b + soundLength(e.s, (e.d ?? 1) * b)), 0);
}

/**
 * Play a cue from the start. Stops any other cue first.
 * `onEvent` is called as each sound starts (for lighting up pictures), and with -1 at the end.
 */
export function playCue(cue: Cue, volume: number, onEvent?: (index: number, e: NoteEvent) => void): Playing | null {
  const ac = audio();
  if (!ac) return null;
  stopCue();
  const gain = ac.createGain();
  gain.gain.value = 1;
  gain.connect(output(ac));
  const b = beat(cue.bpm);
  const t0 = ac.currentTime + 0.06;
  const timers: number[] = [];
  const vol = Math.max(0.05, Math.min(1, volume));
  cue.events.forEach((e, i) => {
    voices[e.s](ac, gain, t0 + e.at * b, e.n ?? 0, (e.d ?? 1) * b * 0.9, (e.v ?? 0.8) * vol);
    if (onEvent) timers.push(window.setTimeout(() => onEvent(i, e), 60 + e.at * b * 1000));
  });
  const durationMs = Math.round(cueDuration(cue) * 1000) + 80;
  if (onEvent) timers.push(window.setTimeout(() => onEvent(-1, cue.events[0]), durationMs));
  current = { gain, timers, ac };
  return { stop: stopCue, durationMs };
}

/** Play one sound right now (keys, bars and pads). Notes overlap freely, like a real instrument. */
export function playNote(s: SoundId, n: number, volume: number, dur = 0.5, v = 0.85) {
  const ac = audio();
  if (!ac) return;
  voices[s](ac, output(ac), ac.currentTime + 0.01, n, dur, v * Math.max(0.05, Math.min(1, volume)));
}

/* ---------------- notes and names ---------------- */

/** Semitones from middle C of the white keys C D E F G A B C. */
export const whiteKeys = [0, 2, 4, 5, 7, 9, 11, 12];

const names: Record<'en' | 'de' | 'fr', string[]> = {
  en: ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'],
  de: ['C', 'Cis', 'D', 'Dis', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'Ais', 'H'],
  fr: ['do', 'do♯', 'ré', 'ré♯', 'mi', 'fa', 'fa♯', 'sol', 'sol♯', 'la', 'la♯', 'si'],
};

export function noteName(n: number, lang: 'en' | 'de' | 'fr'): string {
  return names[lang][((n % 12) + 12) % 12];
}

/** A calm rainbow: one colour per note name, the same everywhere in the app. */
const colours = ['#D9796A', '#D9796A', '#E39A5B', '#E39A5B', '#E5C35E', '#93B37E', '#93B37E', '#5FA7A0', '#5FA7A0', '#6F95C7', '#6F95C7', '#9C83C4'];
export const noteColour = (n: number) => colours[((n % 12) + 12) % 12];

/* ---------------- cue helpers ---------------- */

export const single = (s: SoundId, n = 0, v = 0.85, d = 1): Cue => ({ bpm: 60, events: [{ s, n, at: 0, v, d, slot: 0 }] });

/** Steps of a rhythm or melody, one beat each; null is a rest. */
export function sequence(s: SoundId, steps: (number | null)[], bpm: number, v = 0.85): Cue {
  const events: NoteEvent[] = [];
  steps.forEach((n, i) => {
    if (n !== null) events.push({ s, n, at: i, v, d: 1, slot: i });
  });
  return { bpm, events };
}

/** Several sounds in a row, one beat each (e.g. drum, clap, drum, clap). */
export function soundRow(items: (SoundId | null)[], bpm: number, n = 0): Cue {
  const events: NoteEvent[] = [];
  items.forEach((s, i) => {
    if (s) events.push({ s, n, at: i, v: 0.85, d: 1, slot: i });
  });
  return { bpm, events };
}
