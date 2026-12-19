import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Instrument } from '../../services/music';
import { noteColour, noteName } from '../../services/music';
import { useLanguage } from '../../hooks/useLanguage';
import { useMusic } from '../../hooks/useMusic';
import { MusicIcon } from './MusicIcon';

/** Press handlers that respond at once to a finger or pencil, and to Enter or Space. */
function press(fn: () => void) {
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      fn();
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn();
      }
    },
  };
}

/** Flash a key or pad for a moment after it is pressed. */
function useFlash(): [Set<string>, (id: string) => void] {
  const [on, setOn] = useState<Set<string>>(new Set());
  const flash = (id: string) => {
    setOn((s) => new Set(s).add(id));
    window.setTimeout(
      () =>
        setOn((s) => {
          const n = new Set(s);
          n.delete(id);
          return n;
        }),
      220,
    );
  };
  return [on, flash];
}

interface BarsProps {
  keys: number[];
  inst?: Instrument;
  labels?: boolean;
  /** Notes to light up (e.g. while a melody plays) */
  lit?: number[];
  disabled?: boolean;
  onTap?: (n: number) => void;
  compact?: boolean;
}

/** Coloured bars, long and low on the left, short and high on the right. */
export function XylophoneBars({ keys, inst = 'xylophone', labels = true, lit = [], disabled, onTap, compact }: BarsProps) {
  const { lang, t } = useLanguage();
  const music = useMusic();
  const [flash, setFlash] = useFlash();
  const tallest = compact ? 150 : 230;
  return (
    <div className="no-select flex w-full max-w-2xl items-center justify-center gap-1.5 rounded-[2rem] bg-[#EADBC8] px-3 py-4 shadow-soft sm:gap-2.5" role="group" aria-label={t('music.icon.xylophone')}>
      {keys.map((n, i) => {
        const h = tallest - (i * (tallest * 0.45)) / Math.max(1, keys.length - 1);
        const on = lit.includes(n) || flash.has(String(n));
        const name = noteName(n, lang);
        return (
          <button
            key={n}
            type="button"
            data-note={n}
            disabled={disabled}
            aria-label={t('music.note', { name })}
            {...press(() => {
              music.note(inst, n, 0.6);
              setFlash(String(n));
              onTap?.(n);
            })}
            className={`relative flex flex-1 items-end justify-center rounded-2xl pb-3 transition-transform duration-100 ${on ? 'scale-[0.96] brightness-110' : ''} disabled:opacity-60`}
            style={{
              height: h,
              maxWidth: 76,
              background: noteColour(n),
              boxShadow: on ? `0 0 0 5px #fff, 0 0 0 9px ${noteColour(n)}` : 'inset 0 -6px 0 rgba(0,0,0,0.12)',
            }}
          >
            <span className="absolute left-1/2 top-3 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white/70" aria-hidden="true" />
            <span className="absolute bottom-[40%] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-white/70" aria-hidden="true" />
            {labels ? (
              <span className="rounded-lg bg-white/85 px-1.5 text-base font-black text-charcoal sm:text-xl" aria-hidden="true">
                {name}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

const blackAfter = new Set([0, 2, 5, 7, 9]); // C D F G A have a black key to their right

/** A piano keyboard with labelled white keys and black keys between them. */
export function PianoKeys({ from = 0, to = 12, inst = 'piano', onTap }: { from?: number; to?: number; inst?: Instrument; onTap?: (n: number) => void }) {
  const { lang, t } = useLanguage();
  const music = useMusic();
  const [flash, setFlash] = useFlash();
  const whites: number[] = [];
  for (let n = from; n <= to; n++) if ([0, 2, 4, 5, 7, 9, 11].includes(((n % 12) + 12) % 12)) whites.push(n);
  const w = 100 / whites.length;
  const play = (n: number) => {
    music.note(inst, n, 0.7);
    setFlash(String(n));
    onTap?.(n);
  };
  return (
    <div className="no-select relative h-56 w-full max-w-3xl rounded-b-2xl rounded-t-lg bg-charcoal p-1.5 shadow-soft sm:h-64" role="group" aria-label={t('music.icon.piano')}>
      <div className="relative flex h-full">
        {whites.map((n) => {
          const on = flash.has(String(n));
          const name = noteName(n, lang);
          return (
            <button
              key={n}
              type="button"
              data-note={n}
              aria-label={t('music.note', { name })}
              {...press(() => play(n))}
              className={`relative mx-[1px] flex flex-1 flex-col items-center justify-end gap-1 rounded-b-xl pb-3 transition-colors ${on ? 'bg-mustard-soft' : 'bg-white'}`}
            >
              <span className="h-3 w-3 rounded-full" style={{ background: noteColour(n) }} aria-hidden="true" />
              <span className="text-sm font-black text-charcoal sm:text-lg" aria-hidden="true">
                {name}
              </span>
            </button>
          );
        })}
        {whites.map((n, i) => {
          const pc = ((n % 12) + 12) % 12;
          if (!blackAfter.has(pc) || n + 1 > to) return null;
          const b = n + 1;
          const on = flash.has(String(b));
          return (
            <button
              key={b}
              type="button"
              data-note={b}
              aria-label={t('music.note', { name: noteName(b, lang) })}
              {...press(() => play(b))}
              className={`absolute top-0 z-10 h-[58%] rounded-b-lg transition-colors ${on ? 'bg-muted' : 'bg-charcoal'}`}
              style={{ left: `calc(${(i + 1) * w}% - ${w * 0.3}%)`, width: `${w * 0.6}%`, boxShadow: 'inset 0 -5px 0 rgba(255,255,255,0.15)' }}
            />
          );
        })}
      </div>
    </div>
  );
}

const padNote: Partial<Record<Instrument, number>> = { bells: 7 };

/** Big pads for drums and other things you hit or shake. */
export function PercussionPads({ pads = ['drum', 'tambourine', 'maracas', 'bells', 'clap'] as Instrument[], onTap }: { pads?: Instrument[]; onTap?: (s: Instrument) => void }) {
  const { t } = useLanguage();
  const music = useMusic();
  const [flash, setFlash] = useFlash();
  return (
    <div className="no-select grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="group">
      {pads.map((s) => {
        const on = flash.has(s);
        return (
          <button
            key={s}
            type="button"
            data-pad={s}
            aria-label={t(`music.icon.${s}`)}
            {...press(() => {
              music.note(s, padNote[s] ?? 0, 0.5, 0.95);
              setFlash(s);
              onTap?.(s);
            })}
            className={`flex aspect-square flex-col items-center justify-center gap-2 rounded-[2rem] border-[3px] bg-white shadow-soft transition-transform duration-75 ${on ? 'scale-95 border-mustard bg-mustard-soft' : 'border-line'}`}
          >
            <MusicIcon id={s} size={84} />
            <span className="font-extrabold" aria-hidden="true">
              {t(`music.icon.${s}`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Pick the sound for a keyboard or melody. */
export function InstrumentPicker({ value, options, onChange }: { value: Instrument; options: Instrument[]; onChange: (i: Instrument) => void }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label={t('music.sound')}>
      {options.map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={t(`music.icon.${i}`)}
          onClick={() => onChange(i)}
          className={`flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] bg-white shadow-soft transition ${value === i ? 'border-charcoal' : 'border-line opacity-80'}`}
        >
          <MusicIcon id={i} size={44} />
        </button>
      ))}
    </div>
  );
}
