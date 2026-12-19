import type { ActivityDef, Choice, Exercise, Group, Lang, LevelDef, ObjectKind } from '../types';
import { literacyGenerators, type LitContext } from './literacyEngine';
import { musicGenerators } from './musicEngine';
import { alphabet } from '../data/literacy/letters';
import { ASSESSMENT_ID } from '../data/levels';
import { pick, randInt, shuffle, type Rng } from './random';

/**
 * The learning engine turns an activity definition (controlled content: number range,
 * objects, exercise type) into varied, unambiguous exercises. Every exercise has exactly
 * one correct answer, and every distractor is guaranteed to differ from it.
 */

const DEFAULT_OBJECTS: ObjectKind[] = ['apple', 'block', 'star', 'flower', 'ball', 'duck'];

interface GenContext {
  rng: Rng;
  index: number;
  lang?: Lang;
  letters?: string[];
  order?: number[];
  preferLetter?: string;
  /** Try to practise this number (used for extra practice after a mistake). */
  preferN?: number;
  /** Object order for activities that rotate objects */
  objectCycle: ObjectKind[];
}

/** Distinct numbers including `correct`, preferring close neighbours, sorted ascending. */
export function numberChoices(rng: Rng, correct: number, count: number, lo: number, hi: number): number[] {
  const set = new Set<number>([correct]);
  const tiers = [
    [correct - 1, correct + 1],
    [correct - 2, correct + 2],
    [correct - 3, correct + 3],
  ];
  for (const tier of tiers) {
    for (const v of shuffle(rng, tier)) {
      if (set.size >= count) break;
      if (v >= lo && v <= hi) set.add(v);
    }
  }
  let guard = 0;
  while (set.size < count && set.size < hi - lo + 1 && guard++ < 100) set.add(randInt(rng, lo, hi));
  return [...set].sort((a, b) => a - b);
}

const numeralChoices = (values: number[]): Choice[] =>
  values.map((v) => ({ id: `n${v}`, value: v, display: 'numeral' }));

function objectsFor(a: ActivityDef): ObjectKind[] {
  return a.config.objects?.length ? a.config.objects : DEFAULT_OBJECTS;
}

function chooseObject(a: ActivityDef, ctx: GenContext): ObjectKind {
  if (a.config.rotateObjects) return ctx.objectCycle[ctx.index % ctx.objectCycle.length];
  return pick(ctx.rng, objectsFor(a));
}

function chooseN(ctx: GenContext, min: number, max: number): number {
  if (ctx.preferN !== undefined && ctx.preferN >= min && ctx.preferN <= max && ctx.rng() < 0.7) return ctx.preferN;
  return randInt(ctx.rng, min, max);
}

type Partial0 = Omit<Exercise, 'id' | 'subject' | 'level' | 'activityId' | 'difficulty' | 'scored'>;

function difficultyOf(n: number): 1 | 2 | 3 {
  return n <= 3 ? 1 : n <= 6 ? 2 : 3;
}

/* ---------------- Generators, one per exercise type ---------------- */

function genIntro(a: ActivityDef, ctx: GenContext): Partial0 {
  const n = Math.min(a.config.min + ctx.index, a.config.max);
  const object = (['apple', 'duck', 'star'] as ObjectKind[])[(n - 1) % 3];
  return {
    type: 'intro',
    question: { key: 'q.intro', params: { n } },
    speech: { key: 'q.introSpeak', params: { n, word: n } },
    answer: n,
    choices: [],
    visual: { kind: 'intro', value: n, object },
    hint: { key: 'hint.count' },
    praise: { key: 'praise.intro' },
    focusNumber: n,
    signature: `intro-${n}`,
  };
}

function genMultipleChoice(a: ActivityDef, ctx: GenContext): Partial0 {
  const { min, max, mcMode = 'findNumber', choiceCount = 3 } = a.config;
  if (mcMode === 'after') {
    const n = chooseN(ctx, min, max);
    const answer = n + 1;
    return {
      type: 'multipleChoice',
      question: { key: 'q.after', params: { n } },
      answer,
      choices: numeralChoices(numberChoices(ctx.rng, answer, choiceCount, 1, 10)),
      visual: { kind: 'sequence', items: [n, null], direction: 'up' },
      hint: { key: 'hint.after', params: { n } },
      praise: { key: 'praise.after', params: { a: n, n: answer } },
      focusNumber: answer,
      signature: `after-${n}`,
    };
  }
  const n = chooseN(ctx, min, max);
  const choices = numeralChoices(numberChoices(ctx.rng, n, choiceCount, a.config.min, a.config.max));
  if (mcMode === 'wordToNumeral') {
    return {
      type: 'multipleChoice',
      question: { key: 'q.wordToNumeral', params: { word: n } },
      answer: n,
      choices,
      visual: { kind: 'word', value: n },
      hint: { key: 'hint.word' },
      praise: { key: 'praise.number', params: { word: n, n } },
      focusNumber: n,
      signature: `word-${n}`,
    };
  }
  if (mcMode === 'listen') {
    return {
      type: 'multipleChoice',
      question: { key: 'q.listen', params: { word: n } },
      answer: n,
      choices,
      visual: { kind: 'none' },
      hint: { key: 'hint.findNumber', params: { n } },
      praise: { key: 'praise.number', params: { word: n, n } },
      focusNumber: n,
      signature: `listen-${n}-${choices.map((c) => c.value).join('')}`,
    };
  }
  return {
    type: 'multipleChoice',
    question: { key: 'q.findNumber', params: { n } },
    answer: n,
    choices,
    visual: { kind: 'none' },
    hint: { key: 'hint.findNumber', params: { n } },
    praise: { key: 'praise.number', params: { word: n, n } },
    focusNumber: n,
    signature: `find-${n}`,
  };
}

function genCount(a: ActivityDef, ctx: GenContext): Partial0 {
  const { min, max, choiceCount = 3 } = a.config;
  const n = chooseN(ctx, min, max);
  const object = chooseObject(a, ctx);
  const independent = a.level >= 3;
  return {
    type: 'countObjects',
    question: { key: 'q.count', params: { obj: object } },
    helper: { key: independent ? 'ex.tapToMark' : 'ex.tapToCount' },
    answer: n,
    choices: numeralChoices(numberChoices(ctx.rng, n, choiceCount, 1, Math.max(max, choiceCount))),
    visual: { kind: 'group', group: { object, count: n }, tappable: a.config.tappable ?? true },
    hint: { key: 'hint.count' },
    praise: { key: 'praise.count', params: { n, obj: object } },
    focusNumber: n,
    signature: `count-${object}-${n}`,
  };
}

function genMatch(a: ActivityDef, ctx: GenContext): Partial0 {
  const { min, max, choiceCount = 3, matchMode = 'numeralToGroup' } = a.config;
  const n = chooseN(ctx, min, max);
  const object = chooseObject(a, ctx);
  if (matchMode === 'groupToNumeral') {
    return {
      type: 'matchQuantity',
      question: { key: 'q.groupToNumeral', params: { obj: object } },
      answer: n,
      choices: numeralChoices(numberChoices(ctx.rng, n, choiceCount, 1, 10)),
      visual: { kind: 'group', group: { object, count: n }, tappable: true },
      hint: { key: 'hint.groupToNumeral', params: { obj: object } },
      praise: { key: 'praise.match', params: { n, obj: object } },
      focusNumber: n,
      signature: `g2n-${object}-${n}`,
    };
  }
  const counts = numberChoices(ctx.rng, n, choiceCount, Math.max(1, min - 1), max);
  const choices: Choice[] = shuffle(ctx.rng, counts).map((c) => ({
    id: `g${c}`,
    value: c,
    display: 'group',
    group: { object, count: c },
  }));
  return {
    type: 'matchQuantity',
    question: { key: 'q.numeralToGroup', params: { n, obj: object } },
    answer: n,
    choices,
    visual: { kind: 'numeral', value: n },
    hint: { key: 'hint.match', params: { n } },
    praise: { key: 'praise.match', params: { n, obj: object } },
    focusNumber: n,
    signature: `n2g-${object}-${n}`,
  };
}

function twoDistinct(ctx: GenContext, min: number, max: number): [number, number] {
  const x = chooseN(ctx, min, max);
  let y = x;
  let guard = 0;
  while ((y === x || (max - min >= 4 && Math.abs(y - x) < 1)) && guard++ < 50) y = randInt(ctx.rng, min, max);
  return [x, y];
}

function genCompare(a: ActivityDef, ctx: GenContext): Partial0 {
  const { min, max, compareMode = 'more' } = a.config;
  const objects = objectsFor(a);

  if (compareMode === 'number') {
    const [x, y] = twoDistinct(ctx, min, max);
    const askBigger = ctx.rng() < 0.5;
    const answer = askBigger ? Math.max(x, y) : Math.min(x, y);
    const other = answer === x ? y : x;
    return {
      type: 'compare',
      question: { key: askBigger ? 'q.bigger' : 'q.smaller' },
      answer,
      choices: numeralChoices([x, y]),
      visual: { kind: 'none' },
      hint: { key: askBigger ? 'hint.bigger' : 'hint.smaller' },
      praise: { key: askBigger ? 'praise.bigger' : 'praise.smaller', params: { a: answer, b: other } },
      focusNumber: answer,
      signature: `num-${askBigger}-${Math.min(x, y)}-${Math.max(x, y)}`,
    };
  }

  if (compareMode === 'equal') {
    const n = chooseN(ctx, min, max);
    const refObj = pick(ctx.rng, objects);
    const otherObjs = shuffle(ctx.rng, objects.filter((o) => o !== refObj));
    const counts = numberChoices(ctx.rng, n, 3, 1, max);
    const choices: Choice[] = shuffle(ctx.rng, counts).map((c, i) => ({
      id: `g${c}`,
      value: c,
      display: 'group',
      group: { object: otherObjs[i % otherObjs.length] ?? refObj, count: c },
    }));
    return {
      type: 'compare',
      question: { key: 'q.equal' },
      answer: n,
      choices,
      visual: { kind: 'group', group: { object: refObj, count: n }, tappable: false },
      hint: { key: 'hint.equal' },
      praise: { key: 'praise.equal', params: { n } },
      focusNumber: n,
      signature: `eq-${n}-${counts.join('')}`,
    };
  }

  const askMore = compareMode === 'more' ? true : compareMode === 'less' ? false : ctx.rng() < 0.5;
  const [x, y] = twoDistinct(ctx, min, max);
  const [o1, o2] = shuffle(ctx.rng, objects);
  const left: Group = { object: o1, count: x };
  const right: Group = { object: o2 ?? o1, count: y };
  const answer = askMore ? Math.max(x, y) : Math.min(x, y);
  return {
    type: 'compare',
    question: { key: askMore ? 'q.more' : 'q.less' },
    answer,
    choices: [
      { id: 'left', value: x, display: 'side', side: 'left', group: left },
      { id: 'right', value: y, display: 'side', side: 'right', group: right },
    ],
    visual: { kind: 'groupPair', left, right },
    hint: { key: askMore ? 'hint.more' : 'hint.less' },
    praise: { key: askMore ? 'praise.more' : 'praise.less' },
    focusNumber: answer,
    signature: `cmp-${askMore}-${x}-${y}`,
  };
}

function genDragDrop(a: ActivityDef, ctx: GenContext): Partial0 {
  const { min, max } = a.config;
  const n = chooseN(ctx, min, max);
  const object = chooseObject(a, ctx);
  const available = Math.min(n + randInt(ctx.rng, 1, 3), 8);
  return {
    type: 'dragDrop',
    question: { key: 'q.basket', params: { n, obj: object } },
    helper: { key: 'ex.basketHelp' },
    answer: n,
    answerSequence: [n],
    choices: [],
    visual: { kind: 'basket', object, available, target: n },
    hint: { key: 'hint.basket', params: { n } },
    praise: { key: 'praise.basket', params: { n, obj: object } },
    focusNumber: n,
    signature: `basket-${object}-${n}`,
  };
}

function genMissing(a: ActivityDef, ctx: GenContext): Partial0 {
  const { min, max, direction = 'up', seqLength = 5, choiceCount = 3 } = a.config;
  const len = Math.min(seqLength, max - min + 1);
  let seq: number[];
  if (direction === 'up') {
    const start = randInt(ctx.rng, min, max - len + 1);
    seq = Array.from({ length: len }, (_, i) => start + i);
  } else {
    const top = randInt(ctx.rng, min + len - 1, max);
    seq = Array.from({ length: len }, (_, i) => top - i);
  }
  // Prefer a gap away from the very first item so there is something to count from.
  let gapIndex = randInt(ctx.rng, 1, len - 1);
  if (ctx.preferN !== undefined) {
    const idx = seq.indexOf(ctx.preferN);
    if (idx > 0) gapIndex = idx;
  }
  const answer = seq[gapIndex];
  const items = seq.map((v, i) => (i === gapIndex ? null : v));
  return {
    type: 'missingNumber',
    question: { key: direction === 'up' ? 'q.missing' : 'q.missingDown' },
    answer,
    choices: numeralChoices(numberChoices(ctx.rng, answer, choiceCount, 1, Math.max(max, choiceCount))),
    visual: { kind: 'sequence', items, direction },
    hint: { key: direction === 'up' ? 'hint.missing' : 'hint.missingDown' },
    praise: { key: 'praise.missing', params: { n: answer } },
    focusNumber: answer,
    signature: `miss-${direction}-${seq.join('')}-${gapIndex}`,
  };
}

function genOrdering(a: ActivityDef, ctx: GenContext): Partial0 {
  const { min, max, direction = 'up', seqLength = 5 } = a.config;
  // Alternate between consecutive runs (easier) and spread-out numbers.
  let values: number[];
  if (ctx.index % 2 === 0) {
    const start = randInt(ctx.rng, min, max - seqLength + 1);
    values = Array.from({ length: seqLength }, (_, i) => start + i);
  } else {
    values = shuffle(ctx.rng, Array.from({ length: max - min + 1 }, (_, i) => min + i)).slice(0, seqLength);
  }
  const sorted = [...values].sort((x, y) => (direction === 'up' ? x - y : y - x));
  let display = shuffle(ctx.rng, values);
  if (display.every((v, i) => v === sorted[i])) display = [...display].reverse();
  return {
    type: 'ordering',
    question: { key: direction === 'up' ? 'q.orderUp' : 'q.orderDown' },
    answer: sorted[0],
    answerSequence: sorted,
    choices: numeralChoices(display),
    visual: { kind: 'ordering', numbers: display, direction },
    hint: { key: direction === 'up' ? 'hint.orderUp' : 'hint.orderDown' },
    praise: { key: 'praise.order' },
    focusNumber: 0,
    signature: `order-${sorted.join('-')}`,
  };
}

function genMath(a: ActivityDef, ctx: GenContext): Partial0 {
  const { max, mathMode = 'story', choiceCount = 3 } = a.config;
  const object = chooseObject(a, ctx);
  const mode =
    mathMode === 'mixed' ? (ctx.rng() < 0.5 ? 'storyAdd' : 'storySub')
    : mathMode === 'story' ? (a.type === 'subtraction' ? 'storySub' : 'storyAdd')
    : mathMode;

  if (mode === 'missingAddend') {
    const c = randInt(ctx.rng, 2, max);
    const x = randInt(ctx.rng, 1, c - 1);
    const b = c - x;
    return {
      type: 'addition',
      question: { key: 'q.missingAddend', params: { a: x, c } },
      answer: b,
      choices: numeralChoices(numberChoices(ctx.rng, b, choiceCount, 1, 9)),
      visual: { kind: 'equation', a: x, b, op: '+', object, missing: 'b' },
      hint: { key: 'hint.addend', params: { a: x, c } },
      praise: { key: 'praise.add', params: { a: x, b, c } },
      focusNumber: b,
      signature: `addend-${x}-${c}`,
    };
  }

  const isAdd = mode === 'storyAdd' || (mode === 'equation' && ctx.rng() < 0.5);
  if (isAdd) {
    const c = randInt(ctx.rng, 2, max);
    const x = randInt(ctx.rng, 1, c - 1);
    const b = c - x;
    const story = mode !== 'equation';
    return {
      type: 'addition',
      question: story ? { key: 'q.addStory', params: { a: x, b, obj: object } } : { key: 'q.equation', params: { a: x, b, op: 'plus' } },
      answer: c,
      choices: numeralChoices(numberChoices(ctx.rng, c, choiceCount, 1, 10)),
      visual: { kind: 'equation', a: x, b, op: '+', object, missing: 'c' },
      hint: story ? { key: 'hint.add', params: { obj: object } } : { key: 'hint.eqAdd', params: { a: x, b } },
      praise: { key: 'praise.add', params: { a: x, b, c } },
      focusNumber: c,
      signature: `add-${x}-${b}`,
    };
  }
  const x = randInt(ctx.rng, 2, max);
  const b = randInt(ctx.rng, 1, x - 1);
  const c = x - b;
  const story = mode !== 'equation';
  return {
    type: 'subtraction',
    question: story ? { key: 'q.subStory', params: { a: x, b, obj: object } } : { key: 'q.equation', params: { a: x, b, op: 'minus' } },
    answer: c,
    choices: numeralChoices(numberChoices(ctx.rng, c, choiceCount, 1, 10)),
    visual: { kind: 'equation', a: x, b, op: '-', object, missing: 'c' },
    hint: story ? { key: 'hint.sub' } : { key: 'hint.eqSub', params: { a: x, b } },
    praise: { key: 'praise.sub', params: { a: x, b, c } },
    focusNumber: c,
    signature: `sub-${x}-${b}`,
  };
}

const generators: Partial<Record<ActivityDef['type'], (a: ActivityDef, ctx: GenContext) => Partial0>> = {
  intro: genIntro,
  multipleChoice: genMultipleChoice,
  countObjects: genCount,
  matchQuantity: genMatch,
  dragDrop: genDragDrop,
  missingNumber: genMissing,
  ordering: genOrdering,
  compare: genCompare,
  addition: genMath,
  subtraction: genMath,
};

let counter = 0;

function literacyContext(ctx: GenContext): LitContext {
  return {
    rng: ctx.rng,
    index: ctx.index,
    lang: ctx.lang ?? 'en',
    letters: ctx.letters ?? alphabet,
    order: ctx.order ?? [],
    preferLetter: ctx.preferLetter,
  };
}

export function generateExercise(a: ActivityDef, ctx: GenContext): Exercise {
  const gen = a.subject === 'numbers' ? generators[a.type] : undefined;
  const mus = a.subject === 'music' ? musicGenerators[a.type] : undefined;
  const lit = a.subject === 'reading' || a.subject === 'writing' ? literacyGenerators[a.type] : undefined;
  if (!gen && !lit && !mus) throw new Error(`No generator for ${a.subject}/${a.type}`);
  const base: Partial0 = gen ? gen(a, ctx) : mus ? mus(a, literacyContext(ctx)) : lit!(a, literacyContext(ctx));
  counter += 1;
  const difficulty: 1 | 2 | 3 = a.subject === 'numbers' ? difficultyOf(Math.max(base.focusNumber, base.answer)) : a.level <= 2 ? 1 : a.level <= 4 ? 2 : 3;
  return {
    ...base,
    id: `${a.id}-${ctx.index}-${counter}`,
    subject: a.subject,
    level: a.level,
    activityId: a.id,
    difficulty,
    scored: !a.practiceOnly,
  };
}

/** How many questions a session of this activity has. */
export function sessionLength(a: ActivityDef, count: number): number {
  if (a.type === 'intro' && a.subject === 'numbers') return a.config.max - a.config.min + 1;
  if (a.type === 'intro') return a.questionCount;
  return a.maxQuestions ? Math.min(count, a.maxQuestions) : count;
}

function freshContext(a: ActivityDef, rng: Rng, lang: Lang) {
  return {
    rng,
    lang,
    objectCycle: shuffle(rng, objectsFor(a)),
    letters: shuffle(rng, alphabet),
    order: shuffle(rng, Array.from({ length: 40 }, (_, i) => i)),
  };
}

/** Build a session of varied, non-repeating exercises for one activity. */
export function generateSession(a: ActivityDef, count: number, rng: Rng = Math.random, lang: Lang = 'en'): Exercise[] {
  const n = sessionLength(a, count);
  const base = freshContext(a, rng, lang);
  const seen = new Set<string>();
  const out: Exercise[] = [];
  for (let i = 0; i < n; i++) {
    let ex = generateExercise(a, { ...base, index: i });
    let tries = 0;
    while (seen.has(ex.signature) && tries++ < 25) ex = generateExercise(a, { ...base, index: i + 7 * (tries + 1) });
    seen.add(ex.signature);
    out.push(ex);
  }
  return out;
}

/** Mixed final assessment drawn from every scored activity in the level. */
export function generateAssessment(level: LevelDef, rng: Rng = Math.random, lang: Lang = 'en'): Exercise[] {
  const pool = level.activities.filter((a) => !a.practiceOnly && !a.noAssessment);
  const order: ActivityDef[] = [];
  while (order.length < level.assessmentCount) order.push(...shuffle(rng, pool));
  const seen = new Set<string>();
  return order.slice(0, level.assessmentCount).map((a, i) => {
    const base = freshContext(a, rng, lang);
    let ex = generateExercise(a, { ...base, index: i });
    let tries = 0;
    while (seen.has(ex.signature) && tries++ < 25) ex = generateExercise(a, { ...base, index: i + 7 * (tries + 1) });
    seen.add(ex.signature);
    return { ...ex, activityId: ASSESSMENT_ID, sourceActivityId: a.id };
  });
}

/** A fresh, similar exercise for extra practice after a mistake. */
export function generatePractice(a: ActivityDef, after: Exercise, usedSignatures: Set<string>, rng: Rng = Math.random, lang: Lang = 'en'): Exercise {
  const base = freshContext(a, rng, lang);
  let best: Exercise | null = null;
  for (let i = 0; i < 20; i++) {
    const ex = generateExercise(a, { ...base, index: i, preferN: after.focusNumber || undefined, preferLetter: after.focusLetter });
    if (usedSignatures.has(ex.signature)) continue;
    best = ex;
    if (ex.focusNumber === after.focusNumber && ex.focusLetter === after.focusLetter) break;
  }
  return best ?? generateExercise(a, { ...base, index: 0 });
}

export function isCorrect(ex: Exercise, value: number): boolean {
  return value === ex.answer;
}

/** Stars for an activity result: 1 for taking part, 2 at mastery, 3 for (nearly) everything right. */
export function starsFor(accuracy: number, threshold: number): number {
  if (accuracy >= 0.95) return 3;
  if (accuracy >= threshold) return 2;
  return 1;
}
