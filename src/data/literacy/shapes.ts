import type { TraceStroke } from '../../types';
import { A, L, poly, stroke } from './paths';

/**
 * Pre-writing patterns: wide roads for the first steps (level 1), then lines, curves,
 * circles and shapes with a dotted guide (level 2). Units: about 300 wide, 180 tall.
 */
export interface Pattern {
  id: string;
  strokes: TraceStroke[];
  /** Traveller and goal pictures for roads */
  from?: string;
  to?: string;
}

const wave = (x0: number, x1: number, y: number, amp: number, waves: number): TraceStroke => {
  const pts: [number, number][] = [];
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([x0 + (x1 - x0) * t, y - amp * Math.sin(t * waves * Math.PI * 2)]);
  }
  return poly(...pts);
};

const zigzag = (x0: number, x1: number, top: number, bottom: number, teeth: number): TraceStroke => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= teeth * 2; i++) pts.push([x0 + ((x1 - x0) * i) / (teeth * 2), i % 2 === 0 ? bottom : top]);
  return poly(...pts);
};

const loops = (x0: number, y: number, count: number): TraceStroke => {
  // a looping line, like a telephone cord: x = a·t − b·sin t, y = −b·cos t (b > a makes loops)
  const a = 11;
  const b = 30;
  const pts: [number, number][] = [];
  const n = count * 60;
  for (let i = 0; i <= n; i++) {
    const t = (i / 60) * Math.PI * 2;
    pts.push([x0 + a * t - b * Math.sin(t), y + b * Math.cos(t)]);
  }
  return poly(...pts);
};

const spiral = (cx: number, cy: number, turns: number, rMax: number): TraceStroke => {
  const pts: [number, number][] = [];
  const n = turns * 80;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = -Math.PI / 2 - t * turns * Math.PI * 2;
    const r = 6 + (rMax - 6) * t;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return poly(...pts);
};

export const roads: Record<'roadStraight' | 'roadCurvy' | 'roadZigzag', Pattern[]> = {
  roadStraight: [
    { id: 'across', strokes: [poly([20, 90], [280, 90])], from: '🐻', to: '🍯' },
    { id: 'down', strokes: [poly([150, 10], [150, 170])], from: '🐦', to: '🪺' },
    { id: 'slope', strokes: [poly([30, 20], [270, 160])], from: '🛷', to: '🏠' },
    { id: 'slope-up', strokes: [poly([30, 160], [270, 20])], from: '🚀', to: '🌙' },
    { id: 'corner', strokes: [poly([30, 20], [30, 160], [270, 160])], from: '🐻', to: '🫐' },
    { id: 'steps', strokes: [poly([20, 160], [100, 160], [100, 100], [180, 100], [180, 40], [270, 40])], from: '🐈', to: '🐟' },
  ],
  roadCurvy: [
    { id: 'wave', strokes: [wave(20, 280, 90, 45, 1)], from: '🐟', to: '🪸' },
    { id: 'waves', strokes: [wave(20, 280, 90, 35, 2)], from: '🦆', to: '🍞' },
    { id: 'hill', strokes: [stroke(A(150, 160, 125, 140, 180, 360))], from: '🐌', to: '🍓' },
    { id: 'bowl', strokes: [stroke(A(150, 20, 125, 140, 180, 0))], from: '🛹', to: '🏁' },
    { id: 'turn', strokes: [stroke(L(30, 30, 190, 30), A(190, 95, 65, 65, -90, 90), L(190, 160, 30, 160))], from: '🚗', to: '🏁' },
  ],
  roadZigzag: [
    { id: 'zigzag', strokes: [zigzag(20, 280, 40, 150, 3)], from: '🐇', to: '🥕' },
    { id: 'mountains', strokes: [zigzag(20, 280, 20, 170, 2)], from: '🧗', to: '⛺' },
    { id: 'castle', strokes: [poly([20, 150], [20, 60], [80, 60], [80, 150], [140, 150], [140, 60], [200, 60], [200, 150], [260, 150], [260, 60])], from: '🐞', to: '🍃' },
    { id: 'loops', strokes: [loops(50, 95, 3)], from: '🐝', to: '🌻' },
    { id: 'spiral', strokes: [spiral(150, 95, 2, 80)], from: '🐌', to: '🏠' },
  ],
};

export const patterns: Record<'lines' | 'curves' | 'circles' | 'shapes', Pattern[]> = {
  lines: [
    { id: 'down', strokes: [poly([100, 10], [100, 170])] },
    { id: 'across', strokes: [poly([20, 90], [260, 90])] },
    { id: 'slope', strokes: [poly([40, 20], [220, 170])] },
    { id: 'slope-back', strokes: [poly([220, 20], [40, 170])] },
    { id: 'plus', strokes: [poly([140, 10], [140, 170]), poly([60, 90], [220, 90])] },
    { id: 'cross', strokes: [poly([60, 20], [220, 170]), poly([220, 20], [60, 170])] },
    { id: 'fence', strokes: [poly([60, 20], [60, 170]), poly([120, 20], [120, 170]), poly([180, 20], [180, 170]), poly([30, 95], [210, 95])] },
  ],
  curves: [
    { id: 'c', strokes: [stroke(A(150, 95, 75, 80, -45, -315))] },
    { id: 'cup', strokes: [stroke(A(150, 50, 90, 110, 180, 0))] },
    { id: 'arch', strokes: [stroke(A(150, 160, 90, 130, 180, 360))] },
    { id: 'wave', strokes: [wave(20, 280, 90, 40, 1.5)] },
    { id: 'hook', strokes: [stroke(L(180, 10, 180, 120), A(130, 120, 50, 50, 0, 180))] },
    { id: 'rainbow', strokes: [stroke(A(150, 170, 130, 150, 180, 360)), stroke(A(150, 170, 80, 95, 180, 360))] },
  ],
  circles: [
    { id: 'circle', strokes: [stroke(A(150, 95, 80, 80, -90, -450))] },
    { id: 'oval', strokes: [stroke(A(150, 95, 120, 70, -90, -450))] },
    { id: 'spiral', strokes: [spiral(150, 95, 2.5, 85)] },
    { id: 'two-circles', strokes: [stroke(A(85, 95, 60, 60, -90, -450)), stroke(A(215, 95, 60, 60, -90, -450))] },
    { id: 'snowman', strokes: [stroke(A(150, 50, 40, 40, -90, -450)), stroke(A(150, 140, 55, 50, -90, -450))] },
  ],
  shapes: [
    { id: 'square', strokes: [poly([70, 20], [70, 170], [220, 170], [220, 20], [70, 20])] },
    { id: 'triangle', strokes: [poly([150, 15], [50, 170], [250, 170], [150, 15])] },
    { id: 'rectangle', strokes: [poly([30, 50], [30, 150], [270, 150], [270, 50], [30, 50])] },
    { id: 'diamond', strokes: [poly([150, 10], [70, 95], [150, 180], [230, 95], [150, 10])] },
    { id: 'house', strokes: [poly([70, 80], [70, 175], [230, 175], [230, 80]), poly([55, 90], [150, 10], [245, 90])] },
    { id: 'star', strokes: [poly([150, 10], [100, 175], [240, 70], [60, 70], [200, 175], [150, 10])] },
  ],
};

/** Dot-to-dot pictures: dots are tapped in order, the line closes back to the start when closed. */
export const dotPictures: { id: string; e: string; points: [number, number][]; closed: boolean }[] = [
  { id: 'house', e: '🏠', closed: true, points: [[60, 170], [60, 80], [150, 15], [240, 80], [240, 170]] },
  { id: 'star', e: '⭐', closed: true, points: [[150, 10], [180, 70], [245, 75], [195, 118], [212, 180], [150, 148], [88, 180], [105, 118], [55, 75], [120, 70]] },
  { id: 'fish', e: '🐟', closed: true, points: [[40, 95], [110, 40], [190, 60], [250, 30], [250, 160], [190, 130], [110, 150]] },
  { id: 'boat', e: '⛵', closed: true, points: [[40, 120], [260, 120], [220, 175], [80, 175]] },
  { id: 'kite', e: '🪁', closed: true, points: [[150, 10], [230, 80], [150, 175], [70, 80]] },
  { id: 'tree', e: '🌲', closed: true, points: [[150, 10], [230, 130], [165, 130], [165, 175], [135, 175], [135, 130], [70, 130]] },
  { id: 'zigzag', e: '⚡', closed: false, points: [[170, 10], [90, 100], [160, 100], [110, 180]] },
];
