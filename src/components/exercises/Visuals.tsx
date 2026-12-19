import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { Exercise, Group, ObjectKind } from '../../types';
import { ObjectIcon } from '../common/ObjectIcon';
import { ObjectGroup } from '../common/ObjectGroup';
import { useLanguage } from '../../hooks/useLanguage';
import { useVisualScale } from '../../hooks/useMediaQuery';

/* ---------- Tappable counting group ---------- */

interface CountProps {
  group: Group;
  showNumbers: boolean;
  onCount?: (n: number) => void;
  size?: number;
}

/** Objects the child touches one by one; each touch says the next number. */
export function TappableGroup({ group, showNumbers, onCount, size }: CountProps) {
  const { t } = useLanguage();
  const [order, setOrder] = useState<number[]>([]);
  const scale = useVisualScale();
  const iconSize = Math.round((size ?? (group.count > 5 ? 52 : group.count > 3 ? 60 : 76)) * scale);

  const tap = (i: number) => {
    const pos = order.indexOf(i);
    if (pos >= 0) {
      onCount?.(pos + 1);
      return;
    }
    const next = [...order, i];
    setOrder(next);
    onCount?.(next.length);
  };

  const rows: number[][] = [];
  for (let i = 0; i < group.count; i += 5) rows.push(Array.from({ length: Math.min(5, group.count - i) }, (_, k) => i + k));

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-col items-center gap-2">
        {rows.map((row, r) => (
          <div key={r} className="flex flex-wrap justify-center gap-1.5 sm:gap-3">
            {row.map((i) => {
              const pos = order.indexOf(i);
              const counted = pos >= 0;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => tap(i)}
                  aria-label={counted ? t('ex.counted', { n: pos + 1 }) : t('ex.object', { obj: group.object, n: i + 1 })}
                  className={`no-select relative rounded-2xl p-1 transition-[background-color,transform] active:scale-95 ${
                    counted ? 'bg-mustard-soft' : 'hover:bg-white'
                  }`}
                >
                  <ObjectIcon kind={group.object} size={iconSize} />
                  {counted ? (
                    <span
                      className="anim-pop absolute -right-1 -top-1 flex h-8 min-w-8 items-center justify-center rounded-full bg-charcoal px-1 text-base font-black text-cream"
                      aria-hidden="true"
                    >
                      {showNumbers ? pos + 1 : <Check className="h-4 w-4" strokeWidth={3} />}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {order.length > 0 ? (
        <button
          type="button"
          onClick={() => setOrder([])}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-muted hover:bg-white"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> {t('ex.startAgain')}
        </button>
      ) : null}
    </div>
  );
}

/* ---------- Intro: meet a number ---------- */

export function IntroView({ value, object, onCount }: { value: number; object: ObjectKind; onCount: (n: number) => void }) {
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-12">
      <div className="anim-pop flex h-44 w-44 items-center justify-center rounded-[2.5rem] bg-white shadow-lift sm:h-56 sm:w-56">
        <span className="numeral text-[8rem] text-charcoal sm:text-[10rem]" aria-hidden="true">
          {value}
        </span>
      </div>
      <TappableGroup key={value} group={{ object, count: value }} showNumbers onCount={onCount} size={76} />
    </div>
  );
}

/* ---------- Sequence with a gap ---------- */

export function SequenceView({ items, solvedValue }: { items: (number | null)[]; solvedValue?: number }) {
  const { t } = useLanguage();
  return (
    <ol className="flex flex-wrap items-center justify-center gap-2 sm:gap-3" aria-label={items.map((v) => (v === null ? '?' : v)).join(', ')}>
      {items.map((v, i) => (
        <li
          key={i}
          className={`flex h-16 w-16 items-center justify-center rounded-2xl sm:h-20 sm:w-20 ${
            v === null
              ? solvedValue !== undefined
                ? 'anim-pop border-[3px] border-sage-deep bg-sage-soft'
                : 'border-[3px] border-dashed border-dusty-deep bg-dusty-soft'
              : 'bg-white shadow-soft'
          }`}
          aria-label={v === null ? t('ex.emptySlot') : undefined}
        >
          <span className="numeral text-4xl sm:text-5xl">{v === null ? (solvedValue ?? '?') : v}</span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Equations with objects ---------- */

export function EquationView({ ex, solved }: { ex: Exercise; solved: boolean }) {
  if (ex.visual.kind !== 'equation') return null;
  const { a, b, op, object, missing } = ex.visual;
  const scale = useVisualScale();
  const c = op === '+' ? a + b : a - b;
  const size = Math.round((a + b > 7 ? 30 : a + b > 4 ? 38 : 48) * scale);

  const box = (value: number | '?', highlight = false) => (
    <span
      className={`numeral flex h-16 min-w-16 items-center justify-center rounded-2xl px-2 text-5xl sm:h-20 sm:min-w-20 sm:text-6xl ${
        value === '?' ? 'border-[3px] border-dashed border-dusty-deep bg-dusty-soft' : highlight ? 'anim-pop border-[3px] border-sage-deep bg-sage-soft' : 'bg-white shadow-soft'
      }`}
    >
      {value}
    </span>
  );

  let picture;
  if (op === '+' && missing === 'b') {
    // c objects: the first a are solid, the rest are outlined "to find"
    picture = (
      <div className="flex flex-wrap items-center justify-center gap-1">
        {Array.from({ length: a + b }, (_, i) => (
          <span key={i} className={i < a ? '' : solved ? 'anim-pop' : 'rounded-xl border-2 border-dashed border-dusty-deep/60 opacity-50'}>
            <ObjectIcon kind={object} size={size} />
          </span>
        ))}
      </div>
    );
  } else if (op === '+') {
    picture = (
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="rounded-2xl bg-white/70 p-2">
          <ObjectGroup group={{ object, count: a }} size={size} />
        </div>
        <span className="text-4xl font-black text-muted" aria-hidden="true">+</span>
        <div className="rounded-2xl bg-mustard-soft p-2">
          <ObjectGroup group={{ object, count: b }} size={size} />
        </div>
      </div>
    );
  } else {
    // a objects; the last b fade and are crossed through (they "go away")
    picture = (
      <div className="flex max-w-md flex-wrap items-center justify-center gap-1">
        {Array.from({ length: a }, (_, i) => {
          const gone = i >= a - b;
          return (
            <span key={i} className={`relative ${gone ? 'opacity-35' : ''}`}>
              <ObjectIcon kind={object} size={size} />
              {gone ? (
                <svg viewBox="0 0 10 10" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <line x1="1.5" y1="8.5" x2="8.5" y2="1.5" stroke="#343A35" strokeWidth="0.9" strokeLinecap="round" />
                </svg>
              ) : null}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5" aria-hidden="true">
      {picture}
      <div className="flex items-center gap-2 sm:gap-3">
        {box(a)}
        <span className="text-4xl font-black">{op === '+' ? '+' : '−'}</span>
        {missing === 'b' ? box(solved ? b : '?', solved) : box(b)}
        <span className="text-4xl font-black">=</span>
        {missing === 'c' ? box(solved ? c : '?', solved) : box(c)}
      </div>
    </div>
  );
}

/* ---------- Simple wrappers ---------- */

export function BigNumeral({ value }: { value: number }) {
  return (
    <div className="flex h-40 w-40 items-center justify-center rounded-[2.5rem] bg-white shadow-lift sm:h-48 sm:w-48">
      <span className="numeral text-[7.5rem] sm:text-[9rem]">{value}</span>
    </div>
  );
}

export function BigWord({ value }: { value: number }) {
  const { pack } = useLanguage();
  return (
    <div className="rounded-[2rem] bg-white px-10 py-6 shadow-lift">
      <span className="text-5xl font-black sm:text-6xl">{pack.grammar.word(value)}</span>
    </div>
  );
}

export function ReferenceGroup({ group }: { group: Group }) {
  const { t } = useLanguage();
  const scale = useVisualScale();
  return (
    <figure className="flex flex-col items-center gap-2">
      <div className="rounded-3xl bg-white p-4 shadow-soft">
        <ObjectGroup group={group} size={Math.round((group.count > 5 ? 36 : 48) * scale)} />
      </div>
      <figcaption className="sr-only">{t('ex.reference')}</figcaption>
    </figure>
  );
}
