import { useState } from 'react';
import type { Msg } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';

interface Props {
  numbers: number[];
  expected: number[];
  solved: boolean;
  onPlace: (n: number) => void;
  onAttempt: (correct: boolean, message?: Msg) => void;
}

/** Tap the numbers in order; each correct tap moves the number into the next slot. */
export function OrderingExercise({ numbers, expected, solved, onPlace, onAttempt }: Props) {
  const { t } = useLanguage();
  const [placed, setPlaced] = useState<number[]>(solved ? expected : []);
  const [nudge, setNudge] = useState<number | null>(null);

  const tap = (n: number) => {
    if (solved || placed.includes(n)) return;
    const want = expected[placed.length];
    if (n === want) {
      const next = [...placed, n];
      setPlaced(next);
      onPlace(n);
      if (next.length === expected.length) onAttempt(true);
    } else {
      setNudge(n);
      window.setTimeout(() => setNudge(null), 450);
      onAttempt(false, { key: 'fb.orderWrong' });
    }
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <ol className="flex flex-wrap justify-center gap-2 sm:gap-3">
        {expected.map((_, i) => {
          const v = placed[i];
          return (
            <li
              key={i}
              className={`flex h-16 w-16 items-center justify-center rounded-2xl sm:h-20 sm:w-20 ${
                v !== undefined ? 'anim-pop bg-sage-soft border-[3px] border-sage' : 'border-[3px] border-dashed border-line bg-white/60'
              }`}
              aria-label={v !== undefined ? String(v) : t('ex.emptySlot')}
            >
              <span className="numeral text-4xl sm:text-5xl">{v ?? ''}</span>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap justify-center gap-3">
        {numbers.map((n) => {
          const used = placed.includes(n);
          return (
            <button
              key={n}
              type="button"
              disabled={used || solved}
              onClick={() => tap(n)}
              aria-label={String(n)}
              className={`no-select flex h-20 w-20 items-center justify-center rounded-3xl border-[3px] border-line bg-white shadow-soft transition enabled:hover:-translate-y-0.5 enabled:hover:border-dusty enabled:active:scale-95 sm:h-24 sm:w-24 ${
                used ? 'opacity-0' : ''
              } ${nudge === n ? 'anim-nudge' : ''}`}
            >
              <span className="numeral text-5xl sm:text-6xl">{n}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
