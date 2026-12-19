import type { ActivityDef, Choice, ChoiceDisplay, Exercise, Lang, Msg, MusicItem } from '../types';
import {
  type Cue,
  type Instrument,
  type Sfx,
  type SoundId,
  instrumentIds,
  noteName,
  sequence,
  sfxIds,
  single,
  soundRow,
  whiteKeys,
} from './music';
import { pick, shuffle, type Rng } from './random';

/**
 * Exercise generators for music. Every melody and rhythm is made up on the spot from a few
 * notes, so there are no songs (and no copyrighted music) in the app.
 */

export interface MusicContext {
  rng: Rng;
  index: number;
  lang: Lang;
  /** Shuffled index order, so sounds do not repeat too soon */
  order: number[];
}

export type MusicPartial = Omit<Exercise, 'id' | 'subject' | 'level' | 'activityId' | 'difficulty' | 'scored'>;

export type Family = 'percussion' | 'strings' | 'wind';
export const familyOf: Partial<Record<Instrument, Family>> = {
  drum: 'percussion',
  tambourine: 'percussion',
  maracas: 'percussion',
  xylophone: 'percussion',
  bells: 'percussion',
  guitar: 'strings',
  violin: 'strings',
  flute: 'wind',
  trumpet: 'wind',
};
const familyInstruments = Object.keys(familyOf) as Instrument[];
const easyInstruments: Instrument[] = ['drum', 'piano', 'bells', 'guitar', 'trumpet', 'maracas'];

const praise = (rng: Rng): Msg => ({ key: pick(rng, ['mp.1', 'mp.2', 'mp.3', 'mp.4']) });

function base(type: Exercise['type'], over: Partial<MusicPartial> & Pick<MusicPartial, 'question' | 'visual' | 'signature'>, rng: Rng): MusicPartial {
  return {
    type,
    answer: 0,
    choices: [],
    hint: { key: 'mh.listen' },
    praise: praise(rng),
    focusNumber: 0,
    ...over,
  };
}

/** Next item from a shuffled order, so a session walks through the list before repeating. */
const nth = <T,>(ctx: MusicContext, list: readonly T[]): T => list[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % list.length];

function iconChoices(rng: Rng, icons: string[], correct: string, keepOrder = false, display: ChoiceDisplay = 'music') {
  const order = keepOrder ? icons : shuffle(rng, icons);
  const choices: Choice[] = order.map((icon, i) => ({ id: `m${i}-${icon}`, value: i, display, icon }));
  return { choices, answer: order.indexOf(correct) };
}

function distinct<T>(rng: Rng, pool: readonly T[], correct: T, count: number): T[] {
  return [correct, ...shuffle(rng, pool.filter((x) => x !== correct)).slice(0, count - 1)];
}

const melodic = (i: Instrument) => !['drum', 'tambourine', 'maracas', 'clap'].includes(i);

/** A short, recognisable phrase for each instrument. */
export function phrase(inst: Instrument): Cue {
  if (!melodic(inst)) return sequence(inst, [0, 0, null, 0, 0, 0], 170);
  if (inst === 'violin' || inst === 'flute' || inst === 'trumpet') return sequence(inst, [0, 4, 7], 95);
  if (inst === 'bells') return sequence(inst, [7, 4, 0], 110);
  return sequence(inst, [0, 4, 7, 12], 140);
}

/* ---------------- Level 1: Sound Explorers ---------------- */

function genSoundMatch(a: ActivityDef, ctx: MusicContext): MusicPartial {
  const s = nth(ctx, sfxIds);
  const picks = distinct(ctx.rng, sfxIds, s, a.config.choiceCount ?? 3);
  const { choices, answer } = iconChoices(ctx.rng, picks, s);
  return base(
    'soundMatch',
    {
      question: { key: 'mq.whatSound' },
      helper: { key: 'mq.pressPlay' },
      visual: { kind: 'musicListen', cue: single(s) },
      choices,
      answer,
      hint: { key: 'mh.thing' },
      signature: `sm-${s}`,
    },
    ctx.rng,
  );
}

function genHighLow(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const high = ctx.rng() < 0.5;
  const n = high ? pick(ctx.rng, [19, 21, 23, 24, 26]) : pick(ctx.rng, [-24, -22, -20, -19, -17]);
  const inst: Instrument = pick(ctx.rng, ['piano', 'violin', 'trumpet']);
  const { choices, answer } = iconChoices(ctx.rng, ['high', 'low'], high ? 'high' : 'low', true);
  return base(
    'highLow',
    {
      question: { key: 'mq.highLow' },
      speech: { key: 'mq.highLowSpeak' },
      visual: { kind: 'musicListen', cue: { bpm: 60, events: [{ s: inst, n, at: 0, d: 1.4, v: 0.85 }] } },
      choices,
      answer,
      hint: { key: 'mh.highLow' },
      signature: `hl-${inst}-${n}`,
    },
    ctx.rng,
  );
}

function genLoudQuiet(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const loudFirst = ctx.rng() < 0.5;
  const ask: 'loud' | 'quiet' = ctx.rng() < 0.6 ? 'loud' : 'quiet';
  const s: Instrument = pick(ctx.rng, ['drum', 'bells', 'piano', 'xylophone']);
  const n = s === 'drum' ? 0 : pick(ctx.rng, [0, 4, 7]);
  const loud = 1;
  const quiet = 0.1;
  const cue: Cue = {
    bpm: 60,
    events: [
      { s, n, at: 0, v: loudFirst ? loud : quiet, d: 1, slot: 0 },
      { s, n, at: 1.6, v: loudFirst ? quiet : loud, d: 1, slot: 1 },
    ],
  };
  const firstIsAnswer = (ask === 'loud') === loudFirst;
  const { choices, answer } = iconChoices(ctx.rng, ['first', 'second'], firstIsAnswer ? 'first' : 'second', true);
  return base(
    'loudQuiet',
    {
      question: { key: ask === 'loud' ? 'mq.whichLoud' : 'mq.whichQuiet' },
      speech: { key: ask === 'loud' ? 'mq.whichLoudSpeak' : 'mq.whichQuietSpeak' },
      visual: { kind: 'musicListen', cue, show: ['first', 'second'] },
      choices,
      answer,
      hint: { key: 'mh.loudQuiet' },
      signature: `lq-${s}-${loudFirst}-${ask}`,
    },
    ctx.rng,
  );
}

function genInstrumentWhich(a: ActivityDef, ctx: MusicContext): MusicPartial {
  const pool = a.level <= 1 ? easyInstruments : instrumentIds;
  const inst = nth(ctx, pool);
  const picks = distinct(ctx.rng, pool, inst, a.config.choiceCount ?? 3);
  const { choices, answer } = iconChoices(ctx.rng, picks, inst);
  return base(
    'instrumentWhich',
    {
      question: { key: 'mq.whichInstrument' },
      helper: { key: 'mq.pressPlay' },
      visual: { kind: 'musicListen', cue: phrase(inst) },
      choices,
      answer,
      hint: { key: 'mh.instrument' },
      signature: `iw-${inst}-${picks.slice(1).sort().join('')}`,
    },
    ctx.rng,
  );
}

/* ---------------- Level 2: Little Rhythm Makers ---------------- */

function genFastSlow(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const fast = ctx.rng() < 0.5;
  const s: Instrument = pick(ctx.rng, ['drum', 'clap', 'tambourine', 'maracas']);
  const cue = fast ? sequence(s, Array(8).fill(0), 210) : sequence(s, Array(4).fill(0), 58);
  const { choices, answer } = iconChoices(ctx.rng, ['fast', 'slow'], fast ? 'fast' : 'slow', true);
  return base(
    'fastSlow',
    {
      question: { key: 'mq.fastSlow' },
      speech: { key: 'mq.fastSlowSpeak' },
      visual: { kind: 'musicListen', cue },
      choices,
      answer,
      hint: { key: 'mh.fastSlow' },
      signature: `fs-${s}-${fast}`,
    },
    ctx.rng,
  );
}

export const rhythms4: number[][] = [
  [1, 1, 1, 1],
  [1, 0, 1, 0],
  [1, 1, 0, 1],
  [1, 0, 1, 1],
  [1, 1, 1, 0],
  [1, 0, 0, 1],
  [1, 1, 0, 0],
];

const rhythmCue = (s: SoundId, p: number[], bpm = 96): Cue => sequence(s, p.map((x) => (x ? 0 : null)), bpm);

function genRhythmMatch(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const correct = nth(ctx, rhythms4);
  const others = shuffle(ctx.rng, rhythms4.filter((r) => r !== correct)).slice(0, 2);
  const order = shuffle(ctx.rng, [correct, ...others]);
  const choices: Choice[] = order.map((p, i) => ({ id: `r${i}-${p.join('')}`, value: i, display: 'rhythm', pattern: p }));
  const s: Instrument = pick(ctx.rng, ['clap', 'drum']);
  return base(
    'rhythmMatch',
    {
      question: { key: 'mq.rhythmMatch' },
      helper: { key: 'mq.rhythmHelper' },
      visual: { kind: 'musicListen', cue: rhythmCue(s, correct), show: [] },
      choices,
      answer: order.indexOf(correct),
      hint: { key: 'mh.rhythm' },
      signature: `rm-${correct.join('')}`,
    },
    ctx.rng,
  );
}

const patternUnits: Instrument[][] = [
  ['drum', 'clap'],
  ['drum', 'drum', 'clap'],
  ['clap', 'drum', 'drum'],
  ['drum', 'clap', 'clap'],
  ['maracas', 'drum'],
  ['drum', 'maracas', 'clap'],
  ['tambourine', 'drum'],
  ['clap', 'clap', 'tambourine'],
];
const patternSounds: Instrument[] = ['drum', 'clap', 'maracas', 'tambourine'];

function genRhythmPattern(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const unit = nth(ctx, patternUnits);
  const len = unit.length * 2 + 1 + Math.floor(ctx.rng() * unit.length);
  const full = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
  const correct = full[len - 1];
  const items: (MusicItem | null)[] = full.map((s, i) => (i === len - 1 ? null : { icon: s }));
  const picks = distinct(ctx.rng, patternSounds, correct, 3);
  const { choices, answer } = iconChoices(ctx.rng, picks, correct);
  return base(
    'rhythmPattern',
    {
      question: { key: 'mq.whatNext' },
      speech: { key: 'mq.whatNextSpeak' },
      visual: { kind: 'musicRow', items, cue: soundRow([...full.slice(0, -1), null], 120) },
      choices,
      answer,
      hint: { key: 'mh.pattern' },
      signature: `rp-${unit.join('')}-${len}`,
    },
    ctx.rng,
  );
}

function genRhythmEcho(a: ActivityDef, ctx: MusicContext): MusicPartial {
  const lo = a.config.min || 2;
  const hi = a.config.max || 5;
  const n = lo + ((ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % (hi - lo + 1));
  const pad: Instrument = 'drum';
  return base(
    'rhythmEcho',
    {
      question: { key: 'mq.echoDrum' },
      helper: { key: 'mq.echoDrumHelper' },
      visual: { kind: 'drumEcho', cue: sequence(pad, Array(n).fill(0), 112), target: n, pad },
      hint: { key: 'mh.count' },
      focusNumber: n,
      signature: `re-${n}-${ctx.index}`,
    },
    ctx.rng,
  );
}

/* ---------------- Level 3: Instrument Explorers ---------------- */

function genMeetInstrument(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const inst = instrumentIds[ctx.index % instrumentIds.length];
  return base(
    'intro',
    {
      question: { key: `music.this.${inst}` },
      helper: { key: 'mq.tapToHear' },
      speech: { key: `music.this.${inst}`, params: {} },
      visual: { kind: 'instrumentIntro', inst, notes: melodic(inst) ? [0, 2, 4, 5, 7, 9, 11, 12] : [] },
      signature: `mi-${inst}`,
    },
    ctx.rng,
  );
}

function genFamily(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const inst = nth(ctx, familyInstruments);
  const fam = familyOf[inst]!;
  const { choices, answer } = iconChoices(ctx.rng, ['percussion', 'strings', 'wind'], fam, true);
  return base(
    'instrumentFamily',
    {
      question: { key: 'mq.family' },
      speech: { key: 'mq.familySpeak' },
      visual: { kind: 'musicListen', cue: phrase(inst), show: [inst] },
      choices,
      answer,
      hint: { key: `mh.family.${fam}` },
      signature: `if-${inst}`,
    },
    ctx.rng,
  );
}

function genInstrumentName(a: ActivityDef, ctx: MusicContext): MusicPartial {
  const inst = nth(ctx, instrumentIds);
  const picks = distinct(ctx.rng, instrumentIds, inst, a.config.choiceCount ?? 3);
  const { choices, answer } = iconChoices(ctx.rng, picks, inst);
  return base(
    'instrumentName',
    {
      question: { key: `music.find.${inst}` },
      visual: { kind: 'none' },
      choices,
      answer,
      hint: { key: 'mh.look' },
      signature: `in-${inst}-${picks.slice(1).sort().join('')}`,
    },
    ctx.rng,
  );
}

/* ---------------- Level 4: Melody Discoverers ---------------- */

function genUpDown(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const dir: 'up' | 'down' | 'same' = pick(ctx.rng, ['up', 'up', 'down', 'down', 'same']);
  const start = Math.floor(ctx.rng() * 5);
  const run = [0, 1, 2, 3].map((i) => whiteKeys[start + i]);
  const notes = dir === 'up' ? run : dir === 'down' ? [...run].reverse() : run.map(() => whiteKeys[start + 1]);
  const inst: Instrument = pick(ctx.rng, ['xylophone', 'piano', 'flute']);
  const { choices, answer } = iconChoices(ctx.rng, ['up', 'down', 'same'], dir, true);
  return base(
    'melodyUpDown',
    {
      question: { key: 'mq.upDown' },
      visual: { kind: 'musicListen', cue: sequence(inst, notes, 120) },
      choices,
      answer,
      hint: { key: 'mh.upDown' },
      signature: `ud-${dir}-${start}-${inst}`,
    },
    ctx.rng,
  );
}

function genHigherNote(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  let i = Math.floor(ctx.rng() * 8);
  let j = Math.floor(ctx.rng() * 8);
  while (Math.abs(i - j) < 2) j = Math.floor(ctx.rng() * 8);
  const a1 = whiteKeys[i];
  const b1 = whiteKeys[j];
  const inst: Instrument = pick(ctx.rng, ['piano', 'xylophone']);
  const cue: Cue = { bpm: 60, events: [{ s: inst, n: a1, at: 0, d: 1, slot: 0 }, { s: inst, n: b1, at: 1.2, d: 1, slot: 1 }] };
  const { choices, answer } = iconChoices(ctx.rng, ['first', 'second'], a1 > b1 ? 'first' : 'second', true);
  return base(
    'higherNote',
    {
      question: { key: 'mq.higher' },
      visual: { kind: 'musicListen', cue, show: ['first', 'second'] },
      choices,
      answer,
      hint: { key: 'mh.higher' },
      signature: `hn-${a1}-${b1}`,
    },
    ctx.rng,
  );
}

function genNoteFind(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const n = nth(ctx, whiteKeys.slice(0, 7));
  return base(
    'noteFind',
    {
      question: { key: 'mq.noteFind', params: { name: noteName(n, ctx.lang) } },
      visual: { kind: 'playBack', inst: 'xylophone', keys: whiteKeys, target: [n] },
      hint: { key: 'mh.noteFind', params: { name: noteName(n, ctx.lang) } },
      focusNumber: 0,
      signature: `nf-${n}`,
    },
    ctx.rng,
  );
}

/** A small, singable melody: steps and little leaps on the given keys. */
export function makeMelody(rng: Rng, keys: number[], length: number): number[] {
  let i = Math.floor(rng() * keys.length);
  const out = [keys[i]];
  while (out.length < length) {
    const step = pick(rng, [-2, -1, -1, 1, 1, 2, 0]);
    const ni = Math.max(0, Math.min(keys.length - 1, i + step));
    if (ni === i && out.length > 1 && out[out.length - 2] === keys[i]) continue; // no three in a row
    i = ni;
    out.push(keys[i]);
  }
  if (new Set(out).size === 1) out[out.length - 1] = keys[(i + 1) % keys.length];
  return out;
}

function genMelodyEcho(a: ActivityDef, ctx: MusicContext): MusicPartial {
  const length = a.config.seqLength ?? 3;
  const keys = whiteKeys.slice(0, a.config.max || 5);
  const melody = makeMelody(ctx.rng, keys, length);
  return base(
    'melodyEcho',
    {
      question: { key: 'mq.echoMelody' },
      helper: { key: 'mq.echoMelodyHelper' },
      visual: { kind: 'playBack', inst: 'xylophone', keys, target: melody, cue: sequence('xylophone', melody, 88) },
      hint: { key: 'mh.echoMelody' },
      signature: `me-${melody.join('.')}`,
    },
    ctx.rng,
  );
}

const noteUnits: number[][] = [
  [0, 4],
  [0, 7],
  [4, 0, 7],
  [0, 0, 7],
  [7, 4],
  [0, 4, 7],
  [5, 9],
  [2, 7, 7],
  [9, 5, 0],
];

function genNotePattern(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const unit = nth(ctx, noteUnits);
  const len = unit.length * 2 + 1 + Math.floor(ctx.rng() * unit.length);
  const full = Array.from({ length: len }, (_, i) => unit[i % unit.length]);
  const correct = full[len - 1];
  const pool = Array.from(new Set([...unit, ...whiteKeys.slice(0, 6)]));
  const picks = distinct(ctx.rng, pool, correct, 3);
  const order = shuffle(ctx.rng, picks);
  const choices: Choice[] = order.map((n, i) => ({ id: `n${i}-${n}`, value: i, display: 'note', note: n, text: noteName(n, ctx.lang) }));
  return base(
    'notePattern',
    {
      question: { key: 'mq.noteNext' },
      visual: {
        kind: 'musicRow',
        items: full.map((n, i) => (i === len - 1 ? null : { note: n })),
        cue: sequence('xylophone', [...full.slice(0, -1), null], 120),
      },
      choices,
      answer: order.indexOf(correct),
      hint: { key: 'mh.pattern' },
      signature: `np-${unit.join('.')}-${len}`,
    },
    ctx.rng,
  );
}

/* ---------------- Level 5: Little Composers ---------------- */

const contour = (m: number[]) => m.map((n, i) => (i === 0 ? 0 : Math.sign(n - m[i - 1]))).join('');

function genMelodyMatch(_a: ActivityDef, ctx: MusicContext): MusicPartial {
  const keys = whiteKeys.slice(0, 6);
  const melody = makeMelody(ctx.rng, keys, 4);
  const options: number[][] = [melody];
  const seen = new Set([melody.join('.')]);
  const tryAdd = (m: number[]) => {
    if (options.length < 3 && !seen.has(m.join('.')) && contour(m) !== contour(melody)) {
      seen.add(m.join('.'));
      options.push(m);
    }
  };
  tryAdd([...melody].reverse());
  for (let k = 0; k < 40 && options.length < 3; k++) tryAdd(makeMelody(ctx.rng, keys, 4));
  while (options.length < 3) options.push(options[options.length - 1].map((n) => keys[Math.min(keys.length - 1, keys.indexOf(n) + 1)]));
  const order = shuffle(ctx.rng, options);
  const choices: Choice[] = order.map((m, i) => ({ id: `mm${i}-${m.join('.')}`, value: i, display: 'melody', notes: m }));
  return base(
    'melodyMatch',
    {
      question: { key: 'mq.melodyMatch' },
      helper: { key: 'mq.melodyMatchHelper' },
      visual: { kind: 'musicListen', cue: sequence('piano', melody, 96) },
      choices,
      answer: order.indexOf(melody),
      hint: { key: 'mh.upDown' },
      signature: `mm-${melody.join('.')}`,
    },
    ctx.rng,
  );
}

function genCompose(a: ActivityDef, ctx: MusicContext): MusicPartial {
  const mode = (a.config.variant ?? 'melody') as 'rhythm' | 'melody' | 'band';
  return base(
    'compose',
    {
      question: { key: `mq.compose.${mode}` },
      helper: { key: `mq.compose.${mode}Helper` },
      visual: { kind: 'compose', mode, steps: 8 },
      praise: { key: 'mp.compose' },
      hint: { key: 'mh.compose' },
      signature: `co-${mode}-${ctx.index}`,
    },
    ctx.rng,
  );
}

export const musicGenerators: Partial<Record<ActivityDef['type'], (a: ActivityDef, ctx: MusicContext) => MusicPartial>> = {
  soundMatch: genSoundMatch,
  highLow: genHighLow,
  loudQuiet: genLoudQuiet,
  instrumentWhich: genInstrumentWhich,
  fastSlow: genFastSlow,
  rhythmMatch: genRhythmMatch,
  rhythmPattern: genRhythmPattern,
  rhythmEcho: genRhythmEcho,
  intro: genMeetInstrument,
  instrumentFamily: genFamily,
  instrumentName: genInstrumentName,
  melodyUpDown: genUpDown,
  higherNote: genHigherNote,
  noteFind: genNoteFind,
  melodyEcho: genMelodyEcho,
  notePattern: genNotePattern,
  melodyMatch: genMelodyMatch,
  compose: genCompose,
};

export type { Sfx };
