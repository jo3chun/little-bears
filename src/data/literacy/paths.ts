import type { TraceStroke } from '../../types';

/**
 * A tiny drawing language for tracing paths. Lines and elliptical arcs are sampled into points
 * so the tracing board can follow a child's finger along each stroke in the right direction.
 * Angles are in degrees, 0 = right, 90 = down (screen coordinates); an arc runs from a0 to a1.
 */
export type Seg =
  | { t: 'L'; x1: number; y1: number; x2: number; y2: number }
  | { t: 'A'; cx: number; cy: number; rx: number; ry: number; a0: number; a1: number };

export const L = (x1: number, y1: number, x2: number, y2: number): Seg => ({ t: 'L', x1, y1, x2, y2 });
export const A = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Seg => ({ t: 'A', cx, cy, rx, ry, a0, a1 });

const STEP = 2;

function sampleSeg(s: Seg, step: number): [number, number][] {
  if (s.t === 'L') {
    const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    const n = Math.max(1, Math.ceil(len / step));
    return Array.from({ length: n + 1 }, (_, i) => [s.x1 + ((s.x2 - s.x1) * i) / n, s.y1 + ((s.y2 - s.y1) * i) / n] as [number, number]);
  }
  const sweep = ((s.a1 - s.a0) * Math.PI) / 180;
  const approxLen = Math.abs(sweep) * ((s.rx + s.ry) / 2);
  const n = Math.max(2, Math.ceil(approxLen / step));
  const a0 = (s.a0 * Math.PI) / 180;
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + (sweep * i) / n;
    return [s.cx + s.rx * Math.cos(a), s.cy + s.ry * Math.sin(a)] as [number, number];
  });
}

/** One continuous stroke made of segments. */
export function stroke(...segs: Seg[]): TraceStroke {
  const pts: [number, number][] = [];
  for (const s of segs) {
    const p = sampleSeg(s, STEP);
    if (pts.length) {
      const [lx, ly] = pts[pts.length - 1];
      if (Math.hypot(p[0][0] - lx, p[0][1] - ly) < 0.5) p.shift();
    }
    pts.push(...p);
  }
  return { points: pts.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]) };
}

/** A stroke through a list of corner points. */
export function poly(...pts: [number, number][]): TraceStroke {
  const segs: Seg[] = [];
  for (let i = 1; i < pts.length; i++) segs.push(L(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
  return stroke(...segs);
}

export const dot = (x: number, y: number): TraceStroke => ({ points: [[x, y]], dot: true });

export function translate(s: TraceStroke, dx: number, dy = 0): TraceStroke {
  return { ...s, points: s.points.map(([x, y]) => [Math.round((x + dx) * 10) / 10, Math.round((y + dy) * 10) / 10]) };
}

export function scale(s: TraceStroke, k: number): TraceStroke {
  return { ...s, points: s.points.map(([x, y]) => [Math.round(x * k * 10) / 10, Math.round(y * k * 10) / 10]) };
}

export function bounds(strokes: TraceStroke[]): { x: number; y: number; w: number; h: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes)
    for (const [x, y] of s.points) {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

/** SVG path data for a stroke. */
export function pathD(s: TraceStroke): string {
  return s.points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
}
