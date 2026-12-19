import { describe, expect, it } from 'vitest';
import { allActivities, levels } from '../data/levels';
import { generateAssessment, generatePractice, generateSession } from '../services/learningEngine';
import { seeded } from '../services/random';
import { translateMsg } from '../i18n';
import type { Exercise, Lang } from '../types';
import de from '../i18n/de';
import en from '../i18n/en';
import fr from '../i18n/fr';
import { wordBank } from '../data/literacy/words';

const langs: Lang[] = ['en', 'de', 'fr'];

function checkText(ex: Exercise, l: Lang) {
  for (const m of [ex.question, ex.hint, ex.praise, ex.helper, ex.speech]) {
    if (!m) continue;
    const s = translateMsg(l, m);
    expect(s, `${l} ${m.key}`).not.toMatch(/\{\w+\}/);
    expect(s).not.toContain('undefined');
    expect(s).not.toContain('NaN');
  }
}

function checkNumbers(ex: Exercise) {
  for (const l of langs) checkText(ex, l);
  if (ex.type === 'intro') return;
  if (ex.type === 'ordering') {
    const seq = ex.answerSequence!;
    expect(new Set(seq).size).toBe(seq.length);
    expect([...ex.choices.map((c) => c.value)].sort((a, b) => a - b)).toEqual([...seq].sort((a, b) => a - b));
    return;
  }
  if (ex.type === 'dragDrop') {
    expect(ex.visual.kind).toBe('basket');
    if (ex.visual.kind === 'basket') expect(ex.visual.available).toBeGreaterThan(ex.visual.target);
    return;
  }
  const values = ex.choices.map((c) => c.value);
  // exactly one correct choice, all choices distinct
  expect(values.filter((v) => v === ex.answer)).toHaveLength(1);
  expect(new Set(values).size).toBe(values.length);
  expect(values.length).toBeGreaterThanOrEqual(2);
  for (const v of values) expect(v).toBeGreaterThanOrEqual(1);
  for (const v of values) expect(v).toBeLessThanOrEqual(10);
  const vis = ex.visual;
  if (vis.kind === 'group' && ex.type !== 'compare') expect(vis.group.count).toBe(ex.answer);
  if (vis.kind === 'sequence' && ex.type === 'missingNumber') {
    const gap = vis.items.indexOf(null);
    const step = vis.direction === 'up' ? 1 : -1;
    const prev = vis.items[gap - 1]!;
    expect(prev + step).toBe(ex.answer);
  }
  if (vis.kind === 'equation') {
    const c = vis.op === '+' ? vis.a + vis.b : vis.a - vis.b;
    expect(c).toBeGreaterThanOrEqual(1);
    expect(ex.answer).toBe(vis.missing === 'c' ? c : vis.b);
  }
  if (vis.kind === 'groupPair') expect(vis.left.count).not.toBe(vis.right.count);
}

function checkLiteracy(ex: Exercise, lang: Lang) {
  checkText(ex, lang);
  const vis = ex.visual;
  const where = `${ex.type} ${ex.signature}`;
  if (vis.kind === 'letterIntro') return;
  if (vis.kind === 'trace') {
    expect(vis.strokes.length, where).toBeGreaterThan(0);
    for (const st of vis.strokes) expect(st.points.length, where).toBeGreaterThanOrEqual(st.dot ? 1 : 2);
    for (const st of vis.strokes) for (const [x, y] of st.points) expect(Number.isFinite(x) && Number.isFinite(y), where).toBe(true);
    return;
  }
  if (vis.kind === 'dots') {
    expect(vis.points.length, where).toBeGreaterThanOrEqual(3);
    return;
  }
  if (vis.kind === 'build') {
    // every token can be built from the tiles
    const pool = [...vis.tiles];
    for (const tok of vis.tokens) {
      const i = pool.indexOf(tok);
      expect(i, `${where} missing tile ${tok}`).toBeGreaterThanOrEqual(0);
      pool.splice(i, 1);
    }
    return;
  }
  const values = ex.choices.map((c) => c.value);
  expect(values.length, where).toBeGreaterThanOrEqual(2);
  expect(values.filter((v) => v === ex.answer), where).toHaveLength(1);
  expect(new Set(values).size, where).toBe(values.length);
  // what the child sees must be different for each choice
  const shown = ex.choices.map((c) => c.text ?? c.emoji ?? String(c.value));
  expect(new Set(shown).size, `${where} ${shown.join('|')}`).toBe(shown.length);
}

function checkMusic(ex: Exercise, lang: Lang) {
  checkText(ex, lang);
  const where = `${ex.type} ${ex.signature}`;
  for (const m of [ex.question, ex.hint, ex.praise, ex.helper, ex.speech]) {
    if (m) expect(m.key in en.strings, `${where} missing key ${m.key}`).toBe(true);
  }
  const vis = ex.visual;
  if (vis.kind === 'instrumentIntro' || vis.kind === 'compose') return;
  if (vis.kind === 'drumEcho') {
    expect(vis.target, where).toBeGreaterThanOrEqual(1);
    expect(vis.cue.events.length, where).toBe(vis.target);
    return;
  }
  if (vis.kind === 'playBack') {
    for (const n of vis.target) expect(vis.keys, where).toContain(n);
    if (vis.cue) expect(vis.cue.events.map((e) => e.n), where).toEqual(vis.target);
    return;
  }
  const values = ex.choices.map((c) => c.value);
  expect(values.length, where).toBeGreaterThanOrEqual(2);
  expect(values.filter((v) => v === ex.answer), where).toHaveLength(1);
  expect(new Set(values).size, where).toBe(values.length);
  const shown = ex.choices.map((c) => c.icon ?? c.pattern?.join('') ?? (c.note !== undefined ? `n${c.note}` : c.notes?.join('.')) ?? '');
  expect(new Set(shown).size, `${where} ${shown.join('|')}`).toBe(shown.length);
  for (const c of ex.choices) if (c.icon) expect(`music.icon.${c.icon}` in en.strings, `${where} ${c.icon}`).toBe(true);
  const right = ex.choices.find((c) => c.value === ex.answer)!;
  if (vis.kind === 'musicRow') {
    const items = vis.items;
    expect(items.indexOf(null), where).toBe(items.length - 1);
    const key = (i: number) => JSON.stringify(items[i]);
    let p = 1;
    while (p < items.length - 1 && !items.slice(p, -1).every((_, k) => key(k + p) === key(k))) p++;
    expect(p, `${where} no repeating unit`).toBeLessThan(items.length - 1);
    const expected = items[items.length - 1 - p]!;
    if (expected.note !== undefined) expect(right.note, where).toBe(expected.note);
    else expect(right.icon, where).toBe(expected.icon);
  }
  if (ex.type === 'rhythmMatch' && vis.kind === 'musicListen') expect(vis.cue.events.map((e) => e.at), where).toEqual(right.pattern!.flatMap((x, i) => (x ? [i] : [])));
  if (ex.type === 'melodyMatch' && vis.kind === 'musicListen') expect(vis.cue.events.map((e) => e.n), where).toEqual(right.notes);
}

const check = (ex: Exercise, lang: Lang) => (ex.subject === 'numbers' ? checkNumbers(ex) : ex.subject === 'music' ? checkMusic(ex, lang) : checkLiteracy(ex, lang));

describe('learning engine', () => {
  it('generates valid, unambiguous exercises for every activity and language', () => {
    for (const a of allActivities) {
      for (const lang of a.subject === 'numbers' ? (['en'] as Lang[]) : langs) {
        for (let seed = 1; seed <= (a.subject === 'numbers' ? 60 : 25); seed++) {
          const session = generateSession(a, 6, seeded(seed * 97 + a.id.length), lang);
          expect(session.length).toBeGreaterThan(0);
          session.forEach((ex) => {
            expect(ex.subject).toBe(a.subject);
            check(ex, lang);
          });
          const extra = generatePractice(a, session[0], new Set(session.map((s) => s.signature)), seeded(seed), lang);
          check(extra, lang);
        }
      }
    }
  }, 60000);

  it('builds mixed final assessments', () => {
    for (const l of levels) {
      for (const lang of l.subject === 'numbers' ? (['en'] as Lang[]) : langs) {
        for (let seed = 1; seed <= 15; seed++) {
          const qs = generateAssessment(l, seeded(seed), lang);
          expect(qs).toHaveLength(l.assessmentCount);
          qs.forEach((q) => check(q, lang));
          expect(qs.every((q) => q.scored && q.sourceActivityId)).toBe(true);
          expect(new Set(qs.map((q) => q.sourceActivityId)).size).toBeGreaterThan(Math.min(3, l.activities.filter((a) => !a.practiceOnly && !a.noAssessment).length - 1));
        }
      }
    }
  });

  it('keeps number levels within their number range', () => {
    for (const a of allActivities.filter((x) => x.subject === 'numbers')) {
      const lvl = levels.find((l) => l.subject === 'numbers' && l.id === a.level)!;
      expect(a.config.max).toBeLessThanOrEqual(lvl.numbers[1]);
    }
  });

  it('has five levels in each subject', () => {
    for (const s of ['numbers', 'reading', 'writing', 'music'] as const) expect(levels.filter((l) => l.subject === s)).toHaveLength(5);
  });
});

describe('translations', () => {
  it('has every key in every language', () => {
    const keys = Object.keys(en.strings).sort();
    expect(Object.keys(de.strings).sort()).toEqual(keys);
    expect(Object.keys(fr.strings).sort()).toEqual(keys);
  });

  it('uses Swiss German spelling (no ß)', () => {
    expect(JSON.stringify(de.strings)).not.toContain('ß');
    expect(JSON.stringify(wordBank.de)).not.toContain('ß');
  });

  it('builds natural sentences', () => {
    expect(translateMsg('en', { key: 'q.count', params: { obj: 'apple' } })).toBe('How many apples can you see?');
    expect(translateMsg('de', { key: 'q.count', params: { obj: 'apple' } })).toBe('Wie viele Äpfel kannst du sehen?');
    expect(translateMsg('fr', { key: 'q.count', params: { obj: 'apple' } })).toBe('Combien de pommes peux-tu voir\u00a0?');
    expect(translateMsg('fr', { key: 'q.count', params: { obj: 'star' } })).toBe('Combien d’étoiles peux-tu voir\u00a0?');
    expect(translateMsg('en', { key: 'praise.count', params: { n: 3, obj: 'apple' } })).toBe('Wonderful! There are three apples!');
    expect(translateMsg('de', { key: 'praise.count', params: { n: 1, obj: 'apple' } })).toBe('Wunderbar! Da ist ein Apfel!');
    expect(translateMsg('de', { key: 'q.numeralToGroup', params: { n: 1, obj: 'apple' } })).toBe('Finde einen Apfel.');
    expect(translateMsg('fr', { key: 'praise.count', params: { n: 1, obj: 'flower' } })).toBe('Bravo\u00a0! Il y a une fleur\u00a0!');
    expect(translateMsg('en', { key: 'q.addStory', params: { a: 2, b: 1, obj: 'apple' } })).toBe(
      'You have two apples. You get one more. How many apples do you have now?',
    );
  });
});
