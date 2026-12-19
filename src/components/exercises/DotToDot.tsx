import { useMemo, useState } from 'react';
import type { Msg } from '../../types';
import { bounds } from '../../data/literacy/paths';
import { useLanguage } from '../../hooks/useLanguage';

interface Props {
  points: [number, number][];
  emoji: string;
  closed: boolean;
  solved: boolean;
  onStep: (n: number) => void;
  onAttempt: (correct: boolean, message?: Msg) => void;
}

/** Tap the dots from 1 upwards; a line joins them and a picture appears. */
export function DotToDot({ points, emoji, closed, solved, onStep, onAttempt }: Props) {
  const { t } = useLanguage();
  const [count, setCount] = useState(solved ? points.length : 0);
  const [nudge, setNudge] = useState<number | null>(null);
  const done = count >= points.length;
  const view = useMemo(() => {
    const b = bounds([{ points }]);
    return { x: b.x - 34, y: b.y - 34, w: b.w + 68, h: b.h + 68 };
  }, [points]);

  const tap = (i: number) => {
    if (done || solved) return;
    if (i === count) {
      const next = count + 1;
      setCount(next);
      onStep(next);
      if (next === points.length) onAttempt(true);
    } else if (i > count) {
      setNudge(i);
      window.setTimeout(() => setNudge(null), 450);
      onAttempt(false, { key: 'lh.dotsNext', params: { n: count + 1 } });
    }
  };

  const line = points.slice(0, count);
  const d = line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ') + (done && closed ? ' Z' : '');
  const cx = view.x + view.w / 2;
  const cy = view.y + view.h / 2;

  return (
    <div className="w-full rounded-[2rem] bg-white p-2 shadow-soft sm:p-3">
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} style={{ width: '100%', height: 'min(46vh, 380px)' }} role="group" aria-label={t('rx.dotsBoard')}>
        {d ? <path d={d} fill={done && closed ? '#FAF2DD' : 'none'} stroke="#9C5239" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" /> : null}
        {done ? (
          <text x={cx} y={cy} fontSize={64} textAnchor="middle" dominantBaseline="central" className="emoji anim-pop" aria-hidden="true">
            {emoji}
          </text>
        ) : null}
        {points.map(([x, y], i) => {
          const reached = i < count;
          const isNext = i === count;
          return (
            <g
              key={i}
              role="button"
              tabIndex={reached || done ? -1 : 0}
              aria-label={t('rx.dot', { n: i + 1 })}
              onPointerDown={(e) => {
                e.preventDefault();
                tap(i);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  tap(i);
                }
              }}
              className={`cursor-pointer outline-none ${nudge === i ? 'anim-nudge' : ''}`}
            >
              <circle cx={x} cy={y} r={26} fill="transparent" />
              <circle cx={x} cy={y} r={isNext ? 15 : 12} fill={reached ? '#9C5239' : isNext ? '#5F7657' : '#E6DFD0'} className={isNext ? 'trace-pulse' : ''} />
              <text x={x} y={y - 24} fontSize={18} fontWeight={900} textAnchor="middle" fill="#343A35" aria-hidden="true">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
