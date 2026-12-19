import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Hand, Play } from 'lucide-react';
import type { Msg, TraceMode, TraceStroke } from '../../types';
import { bounds, pathD } from '../../data/literacy/paths';
import { LINES } from '../../data/literacy/glyphs';
import { useLanguage } from '../../hooks/useLanguage';
import { useReducedMotion } from '../../hooks/useMediaQuery';
import { Emoji } from './LiteracyVisuals';

interface Props {
  strokes: TraceStroke[];
  mode: TraceMode;
  tolerance: number;
  ruled?: boolean;
  traveller?: string;
  goal?: string;
  emoji?: string;
  caption?: string;
  solved: boolean;
  onAttempt: (correct: boolean, message?: Msg) => void;
  onStep: () => void;
}

type Pt = [number, number];
/** A point of the child's own ink: x, y and line width (Apple Pencil pressure). */
type InkPt = [number, number, number];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const INK = '#9C5239';

/**
 * Apple Pencil first. Once a pencil has touched any board, fingers and palms are ignored while
 * the pencil is in use, so a hand resting on the iPad does not draw. If the pencil is put away
 * (no pencil activity for a while), fingers work again.
 */
const PEN_IDLE_MS = 15000;
let lastPen = 0;
const penInUse = () => Date.now() - lastPen < PEN_IDLE_MS;
const inkWidth = (e: React.PointerEvent) =>
  e.pointerType === 'pen' && e.pressure > 0 ? 2.5 + e.pressure * 5 : 4;

/**
 * Tracing board. The child follows each stroke from its green start dot in the right direction.
 * The finger may wander a little (tolerance); going far off the path lifts the pencil, and the
 * child carries on from where they were. Dots (on i and j) are tapped.
 */
export function TraceBoard({ strokes, mode, tolerance, ruled, traveller, goal, emoji, caption, solved, onAttempt, onStep }: Props) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const [strokeIdx, setStrokeIdx] = useState(solved ? strokes.length : 0);
  const [progress, setProgress] = useState(0);
  const [ink, setInk] = useState<InkPt[][]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [demo, setDemo] = useState<number | null>(null);
  const drawing = useRef(false);
  const activePointer = useRef<number | null>(null);
  const activeType = useRef<string>('');
  const offCount = useRef(0);
  const penalised = useRef(false);
  const done = strokeIdx >= strokes.length;

  const view = useMemo(() => {
    const b = bounds(strokes);
    const pad = Math.max(tolerance + 14, 26);
    if (ruled) {
      const top = LINES.top - 22;
      const bottom = LINES.descender + 14;
      return { x: b.x - pad, y: top, w: b.w + pad * 2, h: bottom - top };
    }
    return { x: b.x - pad, y: b.y - pad, w: b.w + pad * 2, h: b.h + pad * 2 };
  }, [strokes, tolerance, ruled]);

  const toSvg = (e: { clientX: number; clientY: number }): Pt | null => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };

  /** Palm rejection: true when this pointer should be ignored. */
  const ignore = (e: React.PointerEvent) => {
    if (e.pointerType === 'pen') {
      lastPen = Date.now();
      return false;
    }
    return e.pointerType === 'touch' && penInUse();
  };

  const finishStroke = useCallback(() => {
    drawing.current = false;
    setProgress(0);
    setNote(null);
    onStep();
    setStrokeIdx((i) => {
      const next = i + 1;
      if (next >= strokes.length) window.setTimeout(() => onAttempt(true), 0);
      return next;
    });
  }, [onAttempt, onStep, strokes.length]);

  const wentOff = () => {
    drawing.current = false;
    offCount.current += 1;
    if (offCount.current >= 2 && !penalised.current) {
      penalised.current = true;
      onAttempt(false, { key: mode === 'road' ? 'lh.road' : 'lh.trace' });
    } else {
      setNote(t(mode === 'road' ? 'lh.road' : 'lh.trace'));
    }
  };

  const onDown = (e: React.PointerEvent) => {
    if (done || solved || ignore(e)) return;
    if (drawing.current && activePointer.current !== e.pointerId) {
      // A pencil takes over from a finger or palm that was already down: drop that line.
      if (e.pointerType !== 'pen' || activeType.current === 'pen') return;
      drawing.current = false;
      setInk((k) => k.slice(0, -1));
    }
    const p = toSvg(e);
    if (!p) return;
    const s = strokes[strokeIdx];
    if (s.dot) {
      if (dist(p, s.points[0]) <= tolerance * 2) finishStroke();
      else setNote(t('lh.tapDot'));
      return;
    }
    if (dist(p, s.points[progress]) <= tolerance * 1.9) {
      drawing.current = true;
      activePointer.current = e.pointerId;
      activeType.current = e.pointerType;
      try {
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      } catch {
        /* pointer already gone */
      }
      setInk((k) => [...k, [[p[0], p[1], inkWidth(e)]]]);
      setNote(null);
    } else {
      setNote(t('lh.startDot'));
    }
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drawing.current || done || e.pointerId !== activePointer.current) return;
    if (e.pointerType === 'pen') lastPen = Date.now();
    const p = toSvg(e);
    if (!p) return;
    const pts = strokes[strokeIdx].points;
    // The Pencil reports up to 240 points a second; use them all for a smooth line.
    const native = e.nativeEvent as PointerEvent;
    const batch = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [];
    const extra: InkPt[] = [];
    for (const c of batch.length ? batch : [native]) {
      const q = toSvg(c);
      if (q) extra.push([q[0], q[1], c.pointerType === 'pen' && c.pressure > 0 ? 2.5 + c.pressure * 5 : 4]);
    }
    setInk((k) => {
      const copy = k.slice();
      copy[copy.length - 1] = [...(copy[copy.length - 1] ?? []), ...extra];
      return copy;
    });
    const look = Math.ceil((tolerance * 2.6) / 2);
    let best = -1;
    for (let j = progress; j <= Math.min(progress + look, pts.length - 1); j++) if (dist(p, pts[j]) <= tolerance) best = j;
    if (best >= 0) {
      if (best >= pts.length - 2) {
        finishStroke();
        return;
      }
      if (best !== progress) setProgress(best);
      return;
    }
    let near = Infinity;
    for (let j = Math.max(0, progress - 6); j <= Math.min(progress + look * 2, pts.length - 1); j++) near = Math.min(near, dist(p, pts[j]));
    if (near > tolerance * 2.1) wentOff();
  };

  const onUp = (e: React.PointerEvent) => {
    if (e.pointerId !== activePointer.current) return;
    if (e.pointerType === 'pen') lastPen = Date.now();
    drawing.current = false;
    activePointer.current = null;
  };

  // "Show me": a dot runs along the current stroke once.
  const showMe = () => {
    if (done) return;
    if (reduced) {
      setDemo(strokes[strokeIdx].points.length - 1);
      window.setTimeout(() => setDemo(null), 900);
      return;
    }
    const pts = strokes[strokeIdx].points;
    const start = performance.now();
    const dur = Math.min(2200, 500 + pts.length * 12);
    const step = (now: number) => {
      const f = Math.min(1, (now - start) / dur);
      setDemo(Math.round(f * (pts.length - 1)));
      if (f < 1) requestAnimationFrame(step);
      else window.setTimeout(() => setDemo(null), 300);
    };
    requestAnimationFrame(step);
  };

  // Keyboard: Enter or Space completes the current stroke (for children who cannot trace on a screen).
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !done) {
      e.preventDefault();
      finishStroke();
    }
  };

  useEffect(() => {
    if (solved) setStrokeIdx(strokes.length);
  }, [solved, strokes.length]);

  const guideWidth = ruled ? 7 : 8;
  const current = strokes[strokeIdx];
  const startPt: Pt | null = current ? current.points[current.dot ? 0 : progress] : null;
  const travellerPt: Pt | null = mode === 'road' && strokes[0] ? (done ? strokes[strokes.length - 1].points.at(-1)! : current.points[progress]) : null;
  const goalPt: Pt | null = mode === 'road' ? strokes[strokes.length - 1].points.at(-1)! : null;

  // direction arrow at the start of the current stroke
  let arrow: string | null = null;
  if (current && !current.dot && mode !== 'road') {
    const pts = current.points;
    const a = pts[Math.min(progress + 4, pts.length - 1)];
    const b = pts[Math.min(progress + 10, pts.length - 1)];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const s = ruled ? 7 : 9;
    const tip: Pt = [b[0] + Math.cos(ang) * s, b[1] + Math.sin(ang) * s];
    const l: Pt = [b[0] + Math.cos(ang + 2.5) * s, b[1] + Math.sin(ang + 2.5) * s];
    const r: Pt = [b[0] + Math.cos(ang - 2.5) * s, b[1] + Math.sin(ang - 2.5) * s];
    arrow = `${tip.join(',')} ${l.join(',')} ${r.join(',')}`;
  }

  const height = ruled ? (strokes.length > 6 ? 'min(30vh, 240px)' : 'min(42vh, 340px)') : 'min(46vh, 380px)';
  const demoPt: Pt | null = demo !== null && current ? current.points[Math.min(demo, current.points.length - 1)] : null;

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {emoji || caption ? (
        <div className="flex items-center gap-3">
          {emoji ? <Emoji e={emoji} size={56} /> : null}
          {caption && mode === 'faint' ? <span className="reading text-4xl font-black sm:text-5xl">{caption}</span> : null}
        </div>
      ) : null}
      <div className="w-full rounded-[2rem] bg-white p-2 shadow-soft sm:p-3">
        <svg
          ref={svgRef}
          viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
          style={{ width: '100%', height, touchAction: 'none' }}
          className="no-select block outline-none"
          role="application"
          tabIndex={0}
          aria-label={`${t('rx.traceBoard')}. ${t('rx.traceKeys')}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
        >
          {ruled ? (
            <g aria-hidden="true">
              <line x1={view.x} x2={view.x + view.w} y1={LINES.top} y2={LINES.top} stroke="#E6DFD0" strokeWidth={1.5} />
              <line x1={view.x} x2={view.x + view.w} y1={LINES.middle} y2={LINES.middle} stroke="#E6DFD0" strokeWidth={1.5} strokeDasharray="6 6" />
              <line x1={view.x} x2={view.x + view.w} y1={LINES.base} y2={LINES.base} stroke="#A9C3D5" strokeWidth={2.5} />
              <line x1={view.x} x2={view.x + view.w} y1={LINES.descender} y2={LINES.descender} stroke="#E6DFD0" strokeWidth={1.5} />
            </g>
          ) : null}

          {/* guides */}
          <g aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((s, i) =>
              s.dot ? (
                <circle key={i} cx={s.points[0][0]} cy={s.points[0][1]} r={ruled ? 6 : 8} fill={i < strokeIdx ? INK : mode === 'faint' ? '#F2ECDF' : '#D8D2C4'} />
              ) : mode === 'road' ? (
                <g key={i}>
                  <path d={pathD(s)} stroke="#EEF2EA" strokeWidth={tolerance * 2} />
                  <path d={pathD(s)} stroke="#A8B9A0" strokeWidth={3} strokeDasharray="2 10" />
                </g>
              ) : (
                <path
                  key={i}
                  d={pathD(s)}
                  stroke={mode === 'faint' ? '#F2ECDF' : '#C9C1B0'}
                  strokeWidth={guideWidth}
                  strokeDasharray={mode === 'faint' ? undefined : '0.5 11'}
                />
              ),
            )}
          </g>

          {/* finished strokes and the part of the current stroke already traced */}
          <g aria-hidden="true" fill="none" stroke={INK} strokeWidth={mode === 'road' ? 7 : guideWidth} strokeLinecap="round" strokeLinejoin="round">
            {strokes.slice(0, strokeIdx).map((s, i) => (s.dot ? null : <path key={i} d={pathD(s)} />))}
            {current && !current.dot && progress > 0 ? <path d={pathD({ points: current.points.slice(0, progress + 1) })} /> : null}
          </g>

          {/* the child's own finger trail, lightly */}
          <g aria-hidden="true" fill="none" stroke="#343A35" strokeOpacity={0.3} strokeLinecap="round" strokeLinejoin="round">
            {ink.slice(-12).map((line, i) =>
              line.every((q) => q[2] === 4) ? (
                <path key={i} strokeWidth={4} d={line.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} />
              ) : (
                <g key={i}>
                  {line.slice(1).map((q, k) => (
                    <line key={k} x1={line[k][0]} y1={line[k][1]} x2={q[0]} y2={q[1]} strokeWidth={(line[k][2] + q[2]) / 2} />
                  ))}
                </g>
              ),
            )}
          </g>

          {goalPt && goal ? (
            <text x={goalPt[0]} y={goalPt[1]} fontSize={tolerance * 2.4} textAnchor="middle" dominantBaseline="central" className="emoji" aria-hidden="true">
              {goal}
            </text>
          ) : null}

          {!done && startPt ? (
            <g aria-hidden="true">
              <circle cx={startPt[0]} cy={startPt[1]} r={ruled ? 9 : 12} fill="#5F7657" className={reduced ? '' : 'trace-pulse'} />
              {strokes.length > 1 && !current.dot ? (
                <text x={startPt[0]} y={startPt[1]} fontSize={ruled ? 11 : 14} fill="#fff" fontWeight={900} textAnchor="middle" dominantBaseline="central">
                  {strokeIdx + 1}
                </text>
              ) : null}
            </g>
          ) : null}
          {arrow ? <polygon points={arrow} fill="#5F7657" aria-hidden="true" /> : null}

          {travellerPt && traveller ? (
            <text x={travellerPt[0]} y={travellerPt[1]} fontSize={tolerance * 2.2} textAnchor="middle" dominantBaseline="central" className="emoji" aria-hidden="true" style={{ pointerEvents: 'none' }}>
              {traveller}
            </text>
          ) : null}

          {demoPt ? <circle cx={demoPt[0]} cy={demoPt[1]} r={ruled ? 8 : 11} fill="#E5C77A" stroke="#8A6D1F" strokeWidth={2} aria-hidden="true" /> : null}
        </svg>
      </div>
      <div className="flex min-h-12 w-full flex-wrap items-center justify-between gap-2">
        <p className="text-base font-bold text-muted" aria-live="polite">
          {done ? '' : note ?? (strokes.length > 1 ? t('rx.strokeOf', { n: strokeIdx + 1, total: strokes.length }) : '')}
        </p>
        {!done ? (
          <button
            type="button"
            onClick={showMe}
            className="inline-flex h-11 items-center gap-2 rounded-2xl border-2 border-line bg-white px-3 font-bold shadow-soft hover:border-dusty"
          >
            {mode === 'road' ? <Hand className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
            {t('rx.showMe')}
          </button>
        ) : null}
      </div>
    </div>
  );
}
