import type { ActivityDef, Choice, Exercise, Lang, Msg, TraceStroke, Visual } from '../types';
import { alphabet, letterName, lookAlike, lookAlikeUpper } from '../data/literacy/letters';
import { findWord, firstLetter, isPlain, letterWords, wordBank, type PicWord } from '../data/literacy/words';
import { sentenceFrames, statements, stories, traceSentences, writeSentences } from '../data/literacy/texts';
import { layout, traceable } from '../data/literacy/glyphs';
import { dotPictures, patterns, roads } from '../data/literacy/shapes';
import { pick, shuffle, type Rng } from './random';

/**
 * Exercise generators for reading and writing. Content comes from the word lists, sentences
 * and stories of the chosen language, so a session is always built in one language.
 */

export interface LitContext {
  rng: Rng;
  index: number;
  lang: Lang;
  /** Shuffled letters for this session, so letters do not repeat too soon */
  letters: string[];
  /** Shuffled index order for patterns and stories */
  order: number[];
  /** Practise this letter (extra practice after a mistake) */
  preferLetter?: string;
}

export type LitPartial = Omit<Exercise, 'id' | 'subject' | 'level' | 'activityId' | 'difficulty' | 'scored'>;

const up = (l: string) => l.toUpperCase();
const raw = (text: string): Msg => ({ key: 'raw', params: { text } });
const praise = (rng: Rng): Msg => ({ key: pick(rng, ['lp.1', 'lp.2', 'lp.3', 'lp.4']) });

function base(type: Exercise['type'], over: Partial<LitPartial> & Pick<LitPartial, 'question' | 'visual' | 'signature'>, rng: Rng): LitPartial {
  return {
    type,
    answer: 0,
    choices: [],
    hint: { key: 'lh.look' },
    praise: praise(rng),
    focusNumber: 0,
    ...over,
  };
}

/* ---------------- helpers ---------------- */

function letterFor(ctx: LitContext): string {
  if (ctx.preferLetter && alphabet.includes(ctx.preferLetter) && ctx.rng() < 0.7) return ctx.preferLetter;
  return ctx.letters[ctx.index % ctx.letters.length];
}

/** Distinct letters including the answer, look-alikes first. Returns shuffled. */
function letterSet(rng: Rng, correct: string, count: number, upper: boolean): string[] {
  const set = new Set<string>([correct]);
  const alikes = upper ? lookAlikeUpper[correct] ?? [] : lookAlike[correct] ?? [];
  for (const a of shuffle(rng, alikes)) if (set.size < count) set.add(a);
  const pool = shuffle(rng, alphabet.map((l) => (upper ? up(l) : l)));
  for (const a of pool) if (set.size < count) set.add(a);
  return shuffle(rng, [...set]);
}

const letterChoices = (letters: string[]): Choice[] => letters.map((l, i) => ({ id: `l${i}-${l}`, value: i, display: 'letter', text: l }));

function choicesWithAnswer<T>(rng: Rng, correct: T, others: T[]): { items: T[]; answer: number } {
  const items = shuffle(rng, [correct, ...others]);
  return { items, answer: items.indexOf(correct) };
}

const SOUND_EXCLUDE: Record<Lang, RegExp> = {
  en: /^(sh|ch|th|wh|kn|ph)|-/,
  de: /^(sch|ch|ph)/i,
  fr: /^(ch|h|qu|ph)/,
};

/** Words whose first letter also gives their first sound. */
const soundWords = (lang: Lang): PicWord[] => wordBank[lang].filter((w) => !SOUND_EXCLUDE[lang].test(w.w) && firstLetter(w.w) !== 'x');

const shortWords = (lang: Lang): PicWord[] => wordBank[lang].filter((w) => w.s);

/** Words a child can trace or build with letter tiles: plain letters only. */
const plainShortWords = (lang: Lang): PicWord[] => shortWords(lang).filter((w) => isPlain(w.w) && traceable(w.w));

function pictureChoices(words: PicWord[]): Choice[] {
  return words.map((w, i) => ({ id: `p${i}-${w.w}`, value: i, display: 'picture', emoji: w.e, say: w.w }));
}

function otherWords(rng: Rng, pool: PicWord[], not: PicWord, count: number, differentFirst = false): PicWord[] {
  const used = new Set<string>([not.w]);
  const firsts = new Set<string>([firstLetter(not.w)]);
  const out: PicWord[] = [];
  for (const w of shuffle(rng, pool)) {
    if (out.length >= count) break;
    if (used.has(w.w) || w.e === not.e) continue;
    if (differentFirst && firsts.has(firstLetter(w.w))) continue;
    out.push(w);
    used.add(w.w);
    firsts.add(firstLetter(w.w));
  }
  return out;
}

const pairText = (l: string) => `${up(l)} ${l}`;

/* ---------------- reading: letters ---------------- */

function genLetterIntro(a: ActivityDef, ctx: LitContext): LitPartial {
  const l = ctx.letters[ctx.index % ctx.letters.length];
  const word = letterWords[ctx.lang][l];
  const pic = word ? findWord(ctx.lang, word) : undefined;
  const sounds = a.config.variant === 'sound';
  const name = letterName(ctx.lang, l);
  const speech: Msg = pic
    ? sounds
      ? { key: 'rq.meetSoundSpeak', params: { name, w: pic.w } }
      : { key: 'rq.meetLetterSpeak', params: { name, w: pic.w } }
    : { key: 'rq.meetLetterSpeakNoWord', params: { name } };
  return base(
    'intro',
    {
      question: { key: sounds ? 'rq.meetSound' : 'rq.meetLetter', params: { L: up(l), l } },
      speech,
      visual: { kind: 'letterIntro', upper: up(l), lower: l, emoji: pic?.e ?? '', word: pic?.w ?? '' },
      praise: { key: 'lp.1' },
      focusLetter: l,
      signature: `intro-${l}`,
    },
    ctx.rng,
  );
}

function genLetterFind(a: ActivityDef, ctx: LitContext): LitPartial {
  const l = letterFor(ctx);
  const upper = a.config.letterCase === 'upper';
  const shown = upper ? up(l) : l;
  const letters = letterSet(ctx.rng, shown, a.config.choiceCount ?? 4, upper);
  const name = letterName(ctx.lang, l);
  return base(
    'letterFind',
    {
      question: { key: upper ? 'rq.findUpper' : 'rq.findLower' },
      speech: { key: upper ? 'rq.findUpperSpeak' : 'rq.findLowerSpeak', params: { name } },
      visual: { kind: 'listen' },
      choices: letterChoices(letters),
      answer: letters.indexOf(shown),
      hint: { key: 'lh.listen' },
      praise: { key: 'lp.letter', params: { name, L: shown } },
      focusLetter: l,
      signature: `find-${shown}`,
    },
    ctx.rng,
  );
}

function genLetterMatch(a: ActivityDef, ctx: LitContext): LitPartial {
  const l = letterFor(ctx);
  const toLower = a.config.variant !== 'toUpper';
  const target = toLower ? l : up(l);
  const letters = letterSet(ctx.rng, target, a.config.choiceCount ?? 4, !toLower);
  return base(
    'letterMatch',
    {
      question: { key: toLower ? 'rq.matchLower' : 'rq.matchUpper' },
      speech: { key: toLower ? 'rq.matchLowerSpeak' : 'rq.matchUpperSpeak', params: { name: letterName(ctx.lang, l) } },
      visual: { kind: 'letter', text: toLower ? up(l) : l },
      choices: letterChoices(letters),
      answer: letters.indexOf(target),
      hint: { key: 'lh.shape' },
      praise: { key: 'lp.pair', params: { pair: `${up(l)} ${l}` } },
      focusLetter: l,
      signature: `match-${target}`,
    },
    ctx.rng,
  );
}

function genLetterOrder(a: ActivityDef, ctx: LitContext): LitPartial {
  const upper = a.config.letterCase === 'upper';
  const start = Math.floor(ctx.rng() * (alphabet.length - 3));
  const run = alphabet.slice(start, start + 4).map((l) => (upper ? up(l) : l));
  const gapAt = ctx.rng() < 0.5 ? 3 : 1 + Math.floor(ctx.rng() * 2);
  const missing = run[gapAt];
  const items = run.map((l, i) => (i === gapAt ? null : l));
  const others = shuffle(ctx.rng, alphabet.map((l) => (upper ? up(l) : l)).filter((l) => !run.includes(l))).slice(0, 2);
  const { items: letters, answer } = choicesWithAnswer(ctx.rng, missing, others);
  return base(
    'letterOrder',
    {
      question: { key: gapAt === 3 ? 'rq.orderNext' : 'rq.orderMissing' },
      visual: { kind: 'letterRow', items },
      choices: letterChoices(letters),
      answer,
      hint: { key: 'lh.alphabet' },
      praise: { key: 'lp.letter', params: { name: letterName(ctx.lang, missing), L: missing } },
      focusLetter: missing.toLowerCase(),
      signature: `order-${run.join('')}-${gapAt}`,
    },
    ctx.rng,
  );
}

/* ---------------- reading: sounds ---------------- */

function wordForLetter(ctx: LitContext, pool: PicWord[]): PicWord {
  if (ctx.preferLetter && ctx.rng() < 0.7) {
    const match = pool.filter((w) => firstLetter(w.w) === ctx.preferLetter);
    if (match.length) return pick(ctx.rng, match);
  }
  return pool[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % pool.length];
}

function firstLetterChoices(rng: Rng, correct: string, count: number, pool: PicWord[]): { letters: string[]; answer: number } {
  const others = shuffle(rng, [...new Set(pool.map((w) => firstLetter(w.w)))].filter((l) => l !== correct)).slice(0, count - 1);
  const { items, answer } = choicesWithAnswer(rng, correct, others);
  return { letters: items, answer };
}

function genSoundFirst(a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = soundWords(ctx.lang);
  const w = wordForLetter(ctx, pool);
  const l = firstLetter(w.w);
  const { letters, answer } = firstLetterChoices(ctx.rng, l, a.config.choiceCount ?? 3, pool);
  const listen = a.config.variant === 'listen';
  return base(
    'soundFirst',
    {
      question: { key: listen ? 'rq.listenFirst' : 'rq.soundFirst' },
      speech: { key: listen ? 'rq.listenFirstSpeak' : 'rq.soundFirstSpeak', params: { w: w.w } },
      visual: listen ? { kind: 'listen' } : { kind: 'picture', emoji: w.e },
      choices: letters.map((x, i) => ({ id: `f${i}-${x}`, value: i, display: 'letter', text: pairText(x) })),
      answer,
      hint: { key: 'lh.sound', params: { w: w.w } },
      praise: { key: 'lp.startsWith', params: { w: w.w, name: letterName(ctx.lang, l), L: up(l) } },
      focusLetter: l,
      signature: `first-${w.w}`,
    },
    ctx.rng,
  );
}

function genSoundPictures(a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = soundWords(ctx.lang);
  const w = wordForLetter(ctx, pool);
  const l = firstLetter(w.w);
  const others = otherWords(ctx.rng, pool, w, (a.config.choiceCount ?? 3) - 1, true);
  const { items, answer } = choicesWithAnswer(ctx.rng, w, others);
  return base(
    'soundPictures',
    {
      question: { key: 'rq.whichStarts', params: { L: pairText(l) } },
      speech: { key: 'rq.whichStartsSpeak', params: { name: letterName(ctx.lang, l), list: items.map((x) => x.w).join(', ') } },
      visual: { kind: 'letter', text: pairText(l) },
      choices: pictureChoices(items),
      answer,
      hint: { key: 'lh.soundList' },
      praise: { key: 'lp.startsWith', params: { w: w.w, name: letterName(ctx.lang, l), L: up(l) } },
      focusLetter: l,
      signature: `pics-${w.w}`,
    },
    ctx.rng,
  );
}

/* ---------------- reading: words ---------------- */

function genWordMissing(a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = shortWords(ctx.lang).filter((w) => w.w.length >= 3);
  const w = wordForLetter(ctx, pool);
  const chars = [...w.w];
  let gap = 0;
  if (a.config.gap === 'middle') {
    const vowels = chars.map((c, i) => (i > 0 && /[aeiouéè]/i.test(c) ? i : -1)).filter((i) => i > 0);
    gap = vowels.length ? pick(ctx.rng, vowels) : 1;
  }
  const missing = chars[gap];
  const isUpper = missing !== missing.toLowerCase();
  const pool2 = a.config.gap === 'middle' ? ['a', 'e', 'i', 'o', 'u'] : alphabet;
  const others = shuffle(ctx.rng, pool2.filter((x) => x !== missing.toLowerCase())).slice(0, 2).map((x) => (isUpper ? up(x) : x));
  const { items, answer } = choicesWithAnswer(ctx.rng, missing, others);
  return base(
    'wordMissing',
    {
      question: { key: 'rq.missingLetter' },
      speech: { key: 'rq.missingLetterSpeak', params: { w: w.w } },
      visual: { kind: 'wordGap', emoji: w.e, parts: chars.map((c, i) => (i === gap ? null : c)), full: w.w },
      choices: letterChoices(items),
      answer,
      hint: { key: 'lh.slowly', params: { w: w.w } },
      praise: { key: 'lp.word', params: { w: w.w } },
      focusLetter: missing.toLowerCase().normalize('NFD').charAt(0),
      signature: `gap-${w.w}-${gap}`,
    },
    ctx.rng,
  );
}

function genWordBuild(_a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = shortWords(ctx.lang).filter((w) => w.w.length <= 5);
  const w = wordForLetter(ctx, pool);
  const tokens = [...w.w];
  let tiles = shuffle(ctx.rng, tokens);
  if (tiles.join('') === w.w && tokens.length > 1) tiles = [...tiles.slice(1), tiles[0]];
  return base(
    'wordBuild',
    {
      question: { key: 'rq.build' },
      speech: { key: 'rq.buildSpeak', params: { w: w.w } },
      visual: { kind: 'build', tokens, tiles, joiner: '', emoji: w.e, say: w.w },
      hint: { key: 'lh.slowly', params: { w: w.w } },
      praise: { key: 'lp.word', params: { w: w.w } },
      focusLetter: firstLetter(w.w),
      signature: `build-${w.w}`,
    },
    ctx.rng,
  );
}

/** Wrong but plausible spellings of a word. */
export function misspellings(rng: Rng, word: string, count: number): string[] {
  const out = new Set<string>();
  const chars = [...word];
  const vowels = ['a', 'e', 'i', 'o', 'u'];
  const attempts = [
    () => {
      // swap two neighbours
      const i = 1 + Math.floor(rng() * Math.max(1, chars.length - 2));
      const c = [...chars];
      if (i + 1 >= c.length) return '';
      [c[i], c[i + 1]] = [c[i + 1], c[i]];
      return c.join('');
    },
    () => {
      // change a vowel
      const idx = chars.map((c, i) => (vowels.includes(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
      if (!idx.length) return '';
      const i = pick(rng, idx);
      const c = [...chars];
      const v = pick(rng, vowels.filter((x) => x !== c[i].toLowerCase()));
      c[i] = c[i] === c[i].toUpperCase() ? v.toUpperCase() : v;
      return c.join('');
    },
    () => {
      // leave out a letter
      if (chars.length < 3) return '';
      const i = 1 + Math.floor(rng() * (chars.length - 1));
      return chars.filter((_, k) => k !== i).join('');
    },
    () => {
      // change the first letter
      const c = [...chars];
      const first = c[0];
      const alt = pick(rng, (lookAlike[first.toLowerCase()] ?? alphabet).filter((x) => x !== first.toLowerCase()));
      c[0] = first === first.toUpperCase() ? up(alt) : alt;
      return c.join('');
    },
  ];
  let guard = 0;
  while (out.size < count && guard++ < 60) {
    const s = pick(rng, attempts)();
    if (s && s !== word && s.toLowerCase() !== word.toLowerCase()) out.add(s);
  }
  return [...out];
}

function textChoices(texts: string[]): Choice[] {
  return texts.map((t, i) => ({ id: `t${i}`, value: i, display: 'text', text: t }));
}

function genWordSpell(_a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = shortWords(ctx.lang);
  const w = wordForLetter(ctx, pool);
  const { items, answer } = choicesWithAnswer(ctx.rng, w.w, misspellings(ctx.rng, w.w, 2));
  return base(
    'wordSpell',
    {
      question: { key: 'rq.spellRight' },
      speech: { key: 'rq.spellRightSpeak', params: { w: w.w } },
      visual: { kind: 'picture', emoji: w.e },
      choices: textChoices(items),
      answer,
      hint: { key: 'lh.slowly', params: { w: w.w } },
      praise: { key: 'lp.word', params: { w: w.w } },
      focusLetter: firstLetter(w.w),
      signature: `spell-${w.w}`,
    },
    ctx.rng,
  );
}

function genReadWord(a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = a.config.words === 'all' ? wordBank[ctx.lang] : shortWords(ctx.lang);
  const w = wordForLetter(ctx, pool);
  const others = otherWords(ctx.rng, pool, w, (a.config.choiceCount ?? 3) - 1);
  const { items, answer } = choicesWithAnswer(ctx.rng, w, others);
  return base(
    'readWord',
    {
      question: { key: 'rq.readWord' },
      visual: { kind: 'text', text: w.w, size: 'word' },
      choices: pictureChoices(items),
      answer,
      hint: { key: 'lh.read' },
      praise: { key: 'lp.word', params: { w: w.w } },
      focusLetter: firstLetter(w.w),
      signature: `rw-${w.w}`,
    },
    ctx.rng,
  );
}

function genReadPicture(a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = a.config.words === 'all' ? wordBank[ctx.lang] : shortWords(ctx.lang);
  const w = wordForLetter(ctx, pool);
  const others = otherWords(ctx.rng, pool, w, (a.config.choiceCount ?? 3) - 1);
  const { items, answer } = choicesWithAnswer(ctx.rng, w, others);
  return base(
    'readPicture',
    {
      question: { key: 'rq.readPicture' },
      visual: { kind: 'picture', emoji: w.e },
      choices: textChoices(items.map((x) => x.w)),
      answer,
      hint: { key: 'lh.read' },
      praise: { key: 'lp.word', params: { w: w.w } },
      focusLetter: firstLetter(w.w),
      signature: `rp-${w.w}`,
    },
    ctx.rng,
  );
}

function genReadSentence(a: ActivityDef, ctx: LitContext): LitPartial {
  const pool = wordBank[ctx.lang].filter((w) => w.w.length <= 6);
  const w = wordForLetter(ctx, pool);
  const sentence = pick(ctx.rng, sentenceFrames(ctx.lang, w));
  const others = otherWords(ctx.rng, pool, w, (a.config.choiceCount ?? 3) - 1);
  const { items, answer } = choicesWithAnswer(ctx.rng, w, others);
  return base(
    'readSentence',
    {
      question: { key: 'rq.readSentence' },
      visual: { kind: 'text', text: sentence, size: 'sentence' },
      choices: pictureChoices(items),
      answer,
      hint: { key: 'lh.readSentence' },
      praise: { key: 'lp.sentence' },
      focusLetter: firstLetter(w.w),
      signature: `rs-${w.w}`,
    },
    ctx.rng,
  );
}

const yesNoChoices = (): Choice[] => [
  { id: 'yes', value: 1, display: 'yesno' },
  { id: 'no', value: 0, display: 'yesno' },
];

function genYesNo(_a: ActivityDef, ctx: LitContext): LitPartial {
  const s = statements[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % statements.length];
  return base(
    'yesNo',
    {
      question: { key: 'rq.yesNo' },
      visual: { kind: 'text', text: s.text[ctx.lang], emoji: s.e, size: 'sentence' },
      choices: yesNoChoices(),
      answer: s.t ? 1 : 0,
      hint: { key: 'lh.readSentence' },
      praise: { key: s.t ? 'lp.yes' : 'lp.no' },
      signature: `yn-${s.e}-${s.text.en}`,
    },
    ctx.rng,
  );
}

/* ---------------- reading: stories ---------------- */

function storyFor(ctx: LitContext) {
  return stories[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % stories.length];
}

function storyVisual(ctx: LitContext, statement?: string): Visual {
  const s = storyFor(ctx);
  return { kind: 'story', emoji: s.e, title: s.title[ctx.lang], sentences: s.sentences[ctx.lang], statement };
}

function genStory(_a: ActivityDef, ctx: LitContext): LitPartial {
  const s = storyFor(ctx);
  const qi = Math.floor(ctx.rng() * s.questions.length);
  const q = s.questions[qi];
  const texts = q.choices.map((c) => c[ctx.lang]);
  const { items, answer } = choicesWithAnswer(ctx.rng, texts[0], texts.slice(1));
  return base(
    'story',
    {
      question: raw(q.q[ctx.lang]),
      visual: storyVisual(ctx),
      choices: textChoices(items),
      answer,
      hint: { key: 'lh.story' },
      praise: { key: 'lp.story' },
      signature: `story-${s.id}-${qi}`,
    },
    ctx.rng,
  );
}

function genStoryTrue(_a: ActivityDef, ctx: LitContext): LitPartial {
  const s = storyFor(ctx);
  const truth = ctx.rng() < 0.5;
  const statement = (truth ? s.yes : s.no)[ctx.lang];
  return base(
    'storyTrue',
    {
      question: { key: 'rq.storyTrue' },
      visual: storyVisual(ctx, statement),
      choices: yesNoChoices(),
      answer: truth ? 1 : 0,
      hint: { key: 'lh.story' },
      praise: { key: truth ? 'lp.yes' : 'lp.no' },
      signature: `st-${s.id}-${truth}`,
    },
    ctx.rng,
  );
}

function genStoryOrder(_a: ActivityDef, ctx: LitContext): LitPartial {
  const s = storyFor(ctx);
  const tokens = s.sentences[ctx.lang];
  let tiles = shuffle(ctx.rng, tokens);
  if (tiles.join('|') === tokens.join('|')) tiles = [...tiles.slice(1), tiles[0]];
  return base(
    'storyOrder',
    {
      question: { key: 'rq.storyOrder' },
      visual: { kind: 'build', tokens, tiles, joiner: ' ', emoji: s.e, story: true },
      hint: { key: 'lh.storyOrder' },
      praise: { key: 'lp.story' },
      signature: `so-${s.id}`,
    },
    ctx.rng,
  );
}

/* ---------------- writing ---------------- */

const TOL = { road: 20, guide: 12, faint: 15 };

function genTrace(a: ActivityDef, ctx: LitContext): LitPartial {
  const kind = a.config.trace ?? 'lines';
  const mode = a.config.traceMode ?? (kind.startsWith('road') ? 'road' : 'guide');
  const tolerance = TOL[mode];
  const pickIdx = <T,>(list: T[]) => list[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % list.length];

  if (kind === 'roadStraight' || kind === 'roadCurvy' || kind === 'roadZigzag') {
    const p = pickIdx(roads[kind]);
    return base(
      'trace',
      {
        question: { key: 'wq.road' },
        visual: { kind: 'trace', strokes: p.strokes, mode, tolerance, traveller: p.from, goal: p.to },
        hint: { key: 'lh.road' },
        praise: { key: 'lp.road' },
        signature: `road-${p.id}`,
      },
      ctx.rng,
    );
  }
  if (kind === 'lines' || kind === 'curves' || kind === 'circles' || kind === 'shapes') {
    const p = pickIdx(patterns[kind]);
    return base(
      'trace',
      {
        question: { key: `wq.${kind}` },
        visual: { kind: 'trace', strokes: p.strokes, mode, tolerance },
        hint: { key: 'lh.trace' },
        praise: { key: 'lp.trace' },
        signature: `pat-${p.id}`,
      },
      ctx.rng,
    );
  }
  if (kind === 'upper' || kind === 'lower' || kind === 'pair') {
    const l = letterFor(ctx);
    const text = kind === 'upper' ? up(l) : kind === 'lower' ? l : `${up(l)}${l}`;
    const name = letterName(ctx.lang, l);
    const memory = mode === 'faint';
    return base(
      'trace',
      {
        question: { key: memory ? 'wq.letterMemory' : kind === 'pair' ? 'wq.letterPair' : 'wq.letter', params: { L: kind === 'pair' ? `${up(l)} ${l}` : text } },
        speech: { key: memory ? 'wq.letterMemorySpeak' : 'wq.letterSpeak', params: { name } },
        visual: { kind: 'trace', strokes: layout(text), mode, tolerance, ruled: true, caption: memory ? text : undefined },
        hint: { key: 'lh.trace' },
        praise: { key: 'lp.traced', params: { L: kind === 'pair' ? `${up(l)} ${l}` : text } },
        focusLetter: l,
        signature: `tl-${text}`,
      },
      ctx.rng,
    );
  }
  if (kind === 'word') {
    const pool = plainShortWords(ctx.lang).filter((w) => w.w.length <= 4);
    const w = wordForLetter(ctx, pool);
    const copy = mode === 'faint';
    return base(
      'trace',
      {
        question: { key: copy ? 'wq.copyWord' : 'wq.word' },
        speech: { key: copy ? 'wq.copyWordSpeak' : 'wq.wordSpeak', params: { w: w.w } },
        visual: { kind: 'trace', strokes: layout(w.w), mode, tolerance, ruled: true, emoji: w.e, caption: w.w },
        hint: { key: 'lh.trace' },
        praise: { key: 'lp.word', params: { w: w.w } },
        focusLetter: firstLetter(w.w),
        signature: `tw-${w.w}`,
      },
      ctx.rng,
    );
  }
  // sentence
  const list = traceSentences[ctx.lang];
  const s = pickIdx(list);
  return base(
    'trace',
    {
      question: { key: 'wq.sentence' },
      speech: { key: 'wq.sentenceSpeak', params: { text: s.text } },
      visual: { kind: 'trace', strokes: layout(s.text), mode, tolerance, ruled: true, emoji: s.e, caption: s.text },
      hint: { key: 'lh.trace' },
      praise: { key: 'lp.sentence' },
      signature: `ts-${s.text}`,
    },
    ctx.rng,
  );
}

function genDots(_a: ActivityDef, ctx: LitContext): LitPartial {
  const d = dotPictures[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % dotPictures.length];
  return base(
    'dots',
    {
      question: { key: 'wq.dots', params: { n: d.points.length } },
      visual: { kind: 'dots', points: d.points, emoji: d.e, closed: d.closed },
      hint: { key: 'lh.dots' },
      praise: { key: 'lp.dots' },
      signature: `dots-${d.id}`,
    },
    ctx.rng,
  );
}

function spellTiles(rng: Rng, word: string, extra: number): string[] {
  const letters = [...word];
  const lowerSet = new Set(letters.map((c) => c.toLowerCase()));
  const distract = shuffle(rng, alphabet.filter((l) => !lowerSet.has(l))).slice(0, extra);
  return shuffle(rng, [...letters, ...distract]);
}

function genSpell(a: ActivityDef, ctx: LitContext): LitPartial {
  if (a.config.variant === 'sentence') {
    const s = writeSentences[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % writeSentences.length];
    const word = s.word[ctx.lang];
    const text = s.text[ctx.lang];
    const prompt = text.replace(word, '___');
    return base(
      'spell',
      {
        question: { key: 'wq.finish' },
        speech: { key: 'wq.finishSpeak', params: { text } },
        visual: { kind: 'build', tokens: [...word], tiles: spellTiles(ctx.rng, word, 2), joiner: '', emoji: s.e, prompt, say: word },
        hint: { key: 'lh.slowly', params: { w: word } },
        praise: { key: 'lp.sentence' },
        focusLetter: firstLetter(word),
        signature: `fin-${word}`,
      },
      ctx.rng,
    );
  }
  const pool = shortWords(ctx.lang).filter((w) => w.w.length <= 5);
  const w = wordForLetter(ctx, pool);
  return base(
    'spell',
    {
      question: { key: 'wq.spell' },
      speech: { key: 'wq.spellSpeak', params: { w: w.w } },
      visual: { kind: 'build', tokens: [...w.w], tiles: spellTiles(ctx.rng, w.w, 2), joiner: '', emoji: w.e, say: w.w },
      hint: { key: 'lh.slowly', params: { w: w.w } },
      praise: { key: 'lp.word', params: { w: w.w } },
      focusLetter: firstLetter(w.w),
      signature: `sp-${w.w}`,
    },
    ctx.rng,
  );
}

function genSentenceBuild(a: ActivityDef, ctx: LitContext): LitPartial {
  let text: string;
  let emoji: string;
  if (a.config.variant === 'story') {
    const options = stories.flatMap((s) => s.sentences[ctx.lang].filter((x) => x.split(' ').length <= 6).map((x) => ({ x, e: s.e })));
    const o = options[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % options.length];
    text = o.x;
    emoji = o.e;
  } else {
    const s = writeSentences[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % writeSentences.length];
    text = s.text[ctx.lang];
    emoji = s.e;
  }
  const tokens = text.split(' ');
  let tiles = shuffle(ctx.rng, tokens);
  if (tiles.join(' ') === text && tokens.length > 1) tiles = [...tiles.slice(1), tiles[0]];
  return base(
    'sentenceBuild',
    {
      question: { key: a.config.variant === 'story' ? 'wq.storyBuild' : 'wq.sentenceBuild' },
      speech: { key: 'wq.sentenceBuildSpeak', params: { text } },
      visual: { kind: 'build', tokens, tiles, joiner: ' ', emoji, say: text },
      hint: { key: 'lh.sentence' },
      praise: { key: 'lp.sentence' },
      signature: `sb-${text}`,
    },
    ctx.rng,
  );
}

function genPunctuation(_a: ActivityDef, ctx: LitContext): LitPartial {
  const s = writeSentences[(ctx.order[ctx.index % ctx.order.length] ?? ctx.index) % writeSentences.length];
  const text = s.text[ctx.lang];
  const noCapital = text.charAt(0).toLowerCase() + text.slice(1);
  const noStop = text.replace(/[.!?]$/, '').replace(/\s$/, '');
  const { items, answer } = choicesWithAnswer(ctx.rng, text, [noCapital, noStop]);
  return base(
    'punctuation',
    {
      question: { key: 'wq.punctuation' },
      visual: { kind: 'picture', emoji: s.e },
      choices: textChoices(items),
      answer,
      hint: { key: 'lh.sentence' },
      praise: { key: 'lp.punctuation' },
      signature: `pu-${text}`,
    },
    ctx.rng,
  );
}

export const literacyGenerators: Partial<Record<ActivityDef['type'], (a: ActivityDef, ctx: LitContext) => LitPartial>> = {
  intro: genLetterIntro,
  letterFind: genLetterFind,
  letterMatch: genLetterMatch,
  letterOrder: genLetterOrder,
  soundFirst: genSoundFirst,
  soundListen: (a, ctx) => genSoundFirst({ ...a, config: { ...a.config, variant: 'listen' } }, ctx),
  soundPictures: genSoundPictures,
  wordMissing: genWordMissing,
  wordBuild: genWordBuild,
  wordSpell: genWordSpell,
  readWord: genReadWord,
  readPicture: genReadPicture,
  readSentence: genReadSentence,
  yesNo: genYesNo,
  story: genStory,
  storyTrue: genStoryTrue,
  storyOrder: genStoryOrder,
  trace: genTrace,
  dots: genDots,
  spell: genSpell,
  sentenceBuild: genSentenceBuild,
  punctuation: genPunctuation,
};

/** Number of strokes in a trace exercise, used for difficulty. */
export const strokeCount = (s: TraceStroke[]): number => s.length;
