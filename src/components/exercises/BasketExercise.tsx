import { useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { Msg, ObjectKind } from '../../types';
import { ObjectIcon } from '../common/ObjectIcon';
import { Button } from '../common/Button';
import { useLanguage } from '../../hooks/useLanguage';
import { useVisualScale } from '../../hooks/useMediaQuery';

interface Props {
  object: ObjectKind;
  available: number;
  target: number;
  solved: boolean;
  onCount: (n: number) => void;
  onAttempt: (correct: boolean, message?: Msg) => void;
}

interface Drag {
  index: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

/**
 * Drag objects into the basket (pointer events work for touch and mouse),
 * or simply tap them. Tapping an object in the basket takes it out again.
 */
export function BasketExercise({ object, available, target, solved, onCount, onAttempt }: Props) {
  const { t } = useLanguage();
  const [inBasket, setInBasket] = useState<number[]>([]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const basketRef = useRef<HTMLDivElement>(null);

  const put = (i: number) => {
    if (solved || inBasket.includes(i)) return;
    const next = [...inBasket, i];
    setInBasket(next);
    onCount(next.length);
  };
  const takeOut = (i: number) => {
    if (solved) return;
    setInBasket((b) => b.filter((x) => x !== i));
  };

  const overBasket = (x: number, y: number) => {
    const r = basketRef.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const onPointerDown = (i: number) => (e: RPointerEvent<HTMLButtonElement>) => {
    if (solved || e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ index: i, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false });
  };
  const onPointerMove = (e: RPointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const moved = drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 8;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved });
  };
  const onPointerUp = (e: RPointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const { index, moved } = drag;
    setDrag(null);
    // A tap (no movement) or a drop over the basket both put it in.
    if (!moved || overBasket(e.clientX, e.clientY)) put(index);
  };

  const check = () => {
    const n = inBasket.length;
    if (n === target) onAttempt(true);
    else if (n > target) onAttempt(false, { key: 'fb.basketTooMany', params: { n: target } });
    else onAttempt(false, { key: 'fb.basketNotYet', params: { n: target } });
  };

  const outside = Array.from({ length: available }, (_, i) => i).filter((i) => !inBasket.includes(i));
  const scale = useVisualScale();
  const size = Math.round(60 * scale);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex min-h-24 flex-wrap justify-center gap-2 rounded-3xl bg-white/60 p-3">
        {outside.map((i) => {
          const dragging = drag?.index === i && drag.moved;
          return (
            <button
              key={i}
              type="button"
              aria-label={t('ex.object', { obj: object, n: i + 1 })}
              onPointerDown={onPointerDown(i)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  put(i);
                }
              }}
              disabled={solved}
              className="no-select touch-none rounded-2xl p-1 transition-transform hover:-translate-y-0.5 active:scale-95"
              style={dragging ? { opacity: 0.3 } : undefined}
            >
              <ObjectIcon kind={object} size={size} />
            </button>
          );
        })}
      </div>

      <div
        ref={basketRef}
        aria-label={t('ex.basket')}
        role="region"
        className={`relative flex min-h-40 w-full max-w-md flex-col items-center justify-end rounded-[2rem] border-[3px] border-dashed px-4 pb-4 pt-6 transition-colors ${
          drag?.moved ? 'border-dusty-deep bg-dusty-soft' : 'border-[#C9A574] bg-mustard-soft'
        }`}
      >
        <div className="flex flex-wrap justify-center gap-1">
          {inBasket.map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => takeOut(i)}
              aria-label={`${t('ex.takeOut')}: ${t('ex.object', { obj: object, n: i + 1 })}`}
              disabled={solved}
              className="anim-pop rounded-xl p-0.5"
            >
              <ObjectIcon kind={object} size={Math.round(46 * scale)} />
            </button>
          ))}
        </div>
        <BasketArt />
      </div>

      {!solved ? (
        <Button size="lg" onClick={check} disabled={inBasket.length === 0}>
          {t('ex.done')}
        </Button>
      ) : null}

      {drag?.moved ? (
        <div
          className="pointer-events-none fixed z-50"
          style={{ left: drag.x - size / 2, top: drag.y - size / 2 }}
          aria-hidden="true"
        >
          <ObjectIcon kind={object} size={size} />
        </div>
      ) : null}
    </div>
  );
}

function BasketArt() {
  return (
    <svg viewBox="0 0 200 40" className="mt-2 h-8 w-48" aria-hidden="true">
      <path d="M10 6h180l-14 30H24z" fill="#D9B98A" />
      <path d="M30 6l8 30M60 6l4 30M90 6v30M110 6v30M140 6l-4 30M170 6l-8 30" stroke="#B89262" strokeWidth="3" />
      <rect x="4" y="2" width="192" height="8" rx="4" fill="#C9A574" />
    </svg>
  );
}
