import type { TraceStroke } from '../../types';
import { A, L, bounds, dot, stroke, translate } from './paths';

/**
 * Print letters for tracing, close to the Swiss "Basisschrift" letter shapes, with the
 * usual stroke order and direction. Units: capitals are 100 tall (top 0, baseline 100);
 * small letters sit between the middle line (45) and the baseline, ascenders reach 0,
 * descenders reach about 140.
 */
export const LINES = { top: 0, middle: 45, base: 100, descender: 140 };

const g: Record<string, TraceStroke[]> = {
  /* ---------- capitals ---------- */
  A: [stroke(L(30, 0, 0, 100)), stroke(L(30, 0, 60, 100)), stroke(L(12, 62, 48, 62))],
  B: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 26, 0), A(26, 25, 24, 25, -90, 90), L(26, 50, 0, 50)), stroke(L(0, 50, 28, 50), A(28, 75, 24, 25, -90, 90), L(28, 100, 0, 100))],
  C: [stroke(A(46, 50, 46, 50, -40, -320))],
  D: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 12, 0), A(12, 50, 48, 50, -90, 90), L(12, 100, 0, 100))],
  E: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 48, 0)), stroke(L(0, 50, 40, 50)), stroke(L(0, 100, 48, 100))],
  F: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 46, 0)), stroke(L(0, 50, 38, 50))],
  G: [stroke(A(46, 50, 46, 50, -40, -360), L(92, 50, 58, 50))],
  H: [stroke(L(0, 0, 0, 100)), stroke(L(56, 0, 56, 100)), stroke(L(0, 50, 56, 50))],
  I: [stroke(L(0, 0, 0, 100))],
  J: [stroke(L(44, 0, 44, 72), A(22, 72, 22, 28, 0, 180))],
  K: [stroke(L(0, 0, 0, 100)), stroke(L(50, 0, 0, 56)), stroke(L(16, 40, 54, 100))],
  L: [stroke(L(0, 0, 0, 100), L(0, 100, 44, 100))],
  M: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 35, 62), L(35, 62, 70, 0), L(70, 0, 70, 100))],
  N: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 58, 100), L(58, 100, 58, 0))],
  O: [stroke(A(46, 50, 46, 50, -90, -450))],
  P: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 24, 0), A(24, 27, 26, 27, -90, 90), L(24, 54, 0, 54))],
  Q: [stroke(A(46, 50, 46, 50, -90, -450)), stroke(L(58, 72, 94, 106))],
  R: [stroke(L(0, 0, 0, 100)), stroke(L(0, 0, 24, 0), A(24, 27, 26, 27, -90, 90), L(24, 54, 0, 54)), stroke(L(20, 54, 54, 100))],
  S: [stroke(A(27, 25, 25, 25, -25, -270), A(27, 75, 27, 25, -90, 155))],
  T: [stroke(L(0, 0, 60, 0)), stroke(L(30, 0, 30, 100))],
  U: [stroke(L(0, 0, 0, 70), A(28, 70, 28, 30, 180, 0), L(56, 70, 56, 0))],
  V: [stroke(L(0, 0, 30, 100), L(30, 100, 60, 0))],
  W: [stroke(L(0, 0, 19, 100), L(19, 100, 42, 22), L(42, 22, 65, 100), L(65, 100, 84, 0))],
  X: [stroke(L(0, 0, 56, 100)), stroke(L(56, 0, 0, 100))],
  Y: [stroke(L(0, 0, 30, 50), L(30, 50, 30, 100)), stroke(L(60, 0, 30, 50))],
  Z: [stroke(L(0, 0, 56, 0), L(56, 0, 0, 100), L(0, 100, 56, 100))],

  /* ---------- small letters ---------- */
  a: [stroke(A(25, 72.5, 25, 27.5, -30, -390)), stroke(L(50, 45, 50, 100))],
  b: [stroke(L(0, 0, 0, 100)), stroke(A(25, 72.5, 25, 27.5, 180, 540))],
  c: [stroke(A(25, 72.5, 25, 27.5, -40, -320))],
  d: [stroke(A(25, 72.5, 25, 27.5, -30, -390)), stroke(L(50, 0, 50, 100))],
  e: [stroke(L(0, 72.5, 50, 72.5), A(25, 72.5, 25, 27.5, 0, -320))],
  f: [stroke(A(30, 16, 14, 14, -20, -180), L(16, 16, 16, 100)), stroke(L(2, 45, 34, 45))],
  g: [stroke(A(25, 72.5, 25, 27.5, -30, -390)), stroke(L(50, 45, 50, 118), A(27, 118, 23, 20, 0, 160))],
  h: [stroke(L(0, 0, 0, 100)), stroke(A(24, 70, 24, 25, 180, 360), L(48, 70, 48, 100))],
  i: [stroke(L(0, 45, 0, 100)), dot(0, 24)],
  j: [stroke(L(24, 45, 24, 120), A(10, 120, 14, 18, 0, 150)), dot(24, 24)],
  k: [stroke(L(0, 0, 0, 100)), stroke(L(42, 45, 0, 80)), stroke(L(14, 70, 44, 100))],
  l: [stroke(L(0, 0, 0, 100))],
  m: [stroke(L(0, 45, 0, 100)), stroke(A(18, 66, 18, 21, 180, 360), L(36, 66, 36, 100)), stroke(A(54, 66, 18, 21, 180, 360), L(72, 66, 72, 100))],
  n: [stroke(L(0, 45, 0, 100)), stroke(A(24, 68, 24, 23, 180, 360), L(48, 68, 48, 100))],
  o: [stroke(A(27, 72.5, 27, 27.5, -90, -450))],
  p: [stroke(L(0, 45, 0, 140)), stroke(A(25, 72.5, 25, 27.5, 180, 540))],
  q: [stroke(A(25, 72.5, 25, 27.5, -30, -390)), stroke(L(50, 45, 50, 140))],
  r: [stroke(L(0, 45, 0, 100)), stroke(A(20, 70, 20, 25, 180, 315))],
  s: [stroke(A(20, 58.5, 18, 13.5, -25, -270), A(20, 86, 20, 14, -90, 155))],
  t: [stroke(L(12, 15, 12, 86), A(26, 86, 14, 14, 180, 90)), stroke(L(0, 45, 30, 45))],
  u: [stroke(L(0, 45, 0, 72), A(24, 72, 24, 28, 180, 0), L(48, 72, 48, 45)), stroke(L(48, 45, 48, 100))],
  v: [stroke(L(0, 45, 25, 100), L(25, 100, 50, 45))],
  w: [stroke(L(0, 45, 15, 100), L(15, 100, 34, 57), L(34, 57, 53, 100), L(53, 100, 68, 45))],
  x: [stroke(L(0, 45, 46, 100)), stroke(L(46, 45, 0, 100))],
  y: [stroke(L(0, 45, 25, 100)), stroke(L(50, 45, 12, 140))],
  z: [stroke(L(0, 45, 46, 45), L(46, 45, 0, 100), L(0, 100, 46, 100))],

  /* ---------- punctuation ---------- */
  '.': [dot(0, 96)],
  '!': [stroke(L(0, 0, 0, 70)), dot(0, 96)],
};

export interface Glyph {
  char: string;
  strokes: TraceStroke[];
  width: number;
}

const cache = new Map<string, Glyph>();

/** A glyph moved so that it starts at x = 0. */
export function glyph(char: string): Glyph | undefined {
  if (cache.has(char)) return cache.get(char);
  const strokes = g[char];
  if (!strokes) return undefined;
  const b = bounds(strokes);
  const out = { char, strokes: strokes.map((s) => translate(s, -b.x)), width: b.w };
  cache.set(char, out);
  return out;
}

export const hasGlyph = (char: string): boolean => char === ' ' || !!g[char];
export const traceable = (text: string): boolean => [...text].every(hasGlyph);

const GAP = 24;
const SPACE = 44;

/** Lay out a word or short sentence as one list of strokes, in writing order. */
export function layout(text: string): TraceStroke[] {
  const out: TraceStroke[] = [];
  let x = 0;
  for (const ch of text) {
    if (ch === ' ') {
      x += SPACE;
      continue;
    }
    const gl = glyph(ch);
    if (!gl) continue;
    out.push(...gl.strokes.map((s) => translate(s, x)));
    x += gl.width + GAP;
  }
  return out;
}

export const upperLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const lowerLetters = 'abcdefghijklmnopqrstuvwxyz'.split('');
