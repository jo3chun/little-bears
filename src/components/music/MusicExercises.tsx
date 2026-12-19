import { useEffect, useRef, useState } from 'react';
import { Check, Play, Square, VolumeX } from 'lucide-react';
import type { Choice, Msg, MusicItem } from '../../types';
import type { Cue, Instrument } from '../../services/music';
import { noteName } from '../../services/music';
import { phrase } from '../../services/musicEngine';
import { useLanguage } from '../../hooks/useLanguage';
import { useMusic } from '../../hooks/useMusic';
import { useVisualScale } from '../../hooks/useMediaQuery';
import { Button } from '../common/Button';
import { MelodyDots, MusicIcon, NoteBubble, RhythmDots } from './MusicIcon';
import { XylophoneBars } from './Instruments';
import { Composer, type ComposeMode } from './Composer';

/** Shown instead of silence when sound is switched off. */
export function SoundOffNote() {
  const { t } = useLanguage();
  const music = useMusic();
  if (music.enabled) return null;
  return (
    <button type="button" onClick={music.turnOn} className="flex items-center gap-2 rounded-2xl bg-terracotta-soft px-4 py-2 font-bold text-charcoal">
      <VolumeX className="h-5 w-5" aria-hidden="true" />
      {t('music.soundOff')}
    </button>
  );
}

/** The big round "listen" button. Sound only plays when it is pressed. */
export function ListenButton({ cue, show, beats, onSlot, onEnd, size = 'lg' }: { cue: Cue; show?: string[]; beats?: number; onSlot?: (slot: number) => void; onEnd?: () => void; size?: 'lg' | 'md' }) {
  const { t } = useLanguage();
  const music = useMusic();
  const [playing, setPlaying] = useState(false);
  const [lit, setLit] = useState(-1);
  const [beat, setBeat] = useState(-1);
  const beatTimer = useRef<number | null>(null);

  const clearBeat = () => {
    if (beatTimer.current) window.clearInterval(beatTimer.current);
    beatTimer.current = null;
  };
  useEffect(
    () => () => {
      clearBeat();
      music.stop();
    },
    // stop when the question changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const start = () => {
    if (playing) {
      music.stop();
      clearBeat();
      setPlaying(false);
      setLit(-1);
      setBeat(-1);
      onSlot?.(-1);
      return;
    }
    const h = music.cue(cue, (i, e) => {
      if (i < 0) {
        setPlaying(false);
        setLit(-1);
        setBeat(-1);
        clearBeat();
        onSlot?.(-1);
        onEnd?.();
        return;
      }
      setLit(e.slot ?? -1);
      onSlot?.(e.slot ?? -1);
    });
    if (!h) return;
    setPlaying(true);
    if (beats) {
      const ms = 60000 / cue.bpm;
      let b = 0;
      setBeat(0);
      clearBeat();
      beatTimer.current = window.setInterval(() => {
        b += 1;
        if (b >= beats) {
          clearBeat();
          setBeat(-1);
        } else setBeat(b);
      }, ms);
    }
  };

  const big = size === 'lg';
  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={start}
        data-listen=""
        aria-label={playing ? t('music.stop') : t('music.listen')}
        className={`anim-pop relative flex items-center justify-center rounded-full bg-[#E4D9EF] text-[#6E5690] shadow-soft transition active:scale-95 ${big ? 'h-32 w-32 sm:h-40 sm:w-40' : 'h-20 w-20'}`}
      >
        {playing ? <span className="absolute inset-0 animate-ping rounded-full bg-[#B9A3CF] opacity-30" aria-hidden="true" /> : null}
        {playing ? <Square className={big ? 'h-12 w-12' : 'h-8 w-8'} fill="currentColor" aria-hidden="true" /> : <Play className={big ? 'ml-2 h-16 w-16 sm:h-20 sm:w-20' : 'ml-1 h-10 w-10'} fill="currentColor" aria-hidden="true" />}
      </button>
      {show && show.length ? (
        <div className="flex items-center gap-6" aria-hidden="true">
          {show.map((id, i) => (
            <span key={`${id}-${i}`} className={`rounded-3xl bg-white p-3 shadow-soft transition-transform ${lit === i ? 'scale-125 ring-4 ring-mustard' : ''}`}>
              <MusicIcon id={id} size={show.length > 1 ? 64 : 110} />
            </span>
          ))}
        </div>
      ) : null}
      {beats ? (
        <div className="flex gap-3" aria-hidden="true">
          {Array.from({ length: beats }, (_, i) => (
            <span key={i} className={`h-4 w-4 rounded-full transition ${beat === i ? 'scale-150 bg-[#6E5690]' : 'bg-line'}`} />
          ))}
        </div>
      ) : null}
      <SoundOffNote />
    </div>
  );
}

/** A row of sounds or notes with a gap to fill. */
export function MusicRowView({ items, cue, solvedItem }: { items: (MusicItem | null)[]; cue: Cue; solvedItem?: MusicItem }) {
  const { lang } = useLanguage();
  const [lit, setLit] = useState(-1);
  const wide = useVisualScale() > 1;
  const many = items.length > 7;
  const size = wide ? (many ? 46 : 58) : many ? 22 : 30;
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ListenButton cue={cue} size="md" onSlot={setLit} />
      <div className="flex max-w-full flex-wrap items-center justify-center gap-1 rounded-3xl bg-white px-2 py-4 shadow-soft sm:gap-3 sm:px-3">
        {items.map((it, i) => {
          const shown = it ?? solvedItem;
          return (
            <span
              key={i}
              className={`flex items-center justify-center rounded-2xl transition-transform ${lit === i ? 'scale-125' : ''} ${it ? '' : 'border-[3px] border-dashed border-dusty bg-dusty-soft'}`}
              style={{ width: size + 12, height: size + 12 }}
            >
              {shown ? shown.note !== undefined ? <NoteBubble n={shown.note} label={noteName(shown.note, lang)} size={size} /> : <MusicIcon id={shown.icon ?? ''} size={size} /> : <span className="text-3xl font-black text-dusty-deep">?</span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Meet an instrument: tap it to hear it, and play its notes. */
export function InstrumentIntro({ inst, notes, onPlayed }: { inst: Instrument; notes: number[]; onPlayed?: () => void }) {
  const { t } = useLanguage();
  const music = useMusic();
  const [bounce, setBounce] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <button
        type="button"
        onClick={() => {
          music.cue(phrase(inst));
          setBounce((b) => b + 1);
          onPlayed?.();
        }}
        aria-label={t('music.hear', { name: t(`music.icon.${inst}`) })}
        className="relative flex h-52 w-52 flex-col items-center justify-center gap-2 rounded-[2.5rem] bg-white shadow-soft transition active:scale-95 sm:h-60 sm:w-60"
      >
        <span key={bounce} className={bounce ? 'anim-pop' : ''}>
          <MusicIcon id={inst} size={150} />
        </span>
        <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#E4D9EF] text-[#6E5690]" aria-hidden="true">
          <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
        </span>
      </button>
      <p className="text-2xl font-black">{t(`music.icon.${inst}`)}</p>
      {notes.length ? <XylophoneBars keys={notes} inst={inst} compact onTap={() => onPlayed?.()} /> : null}
      <SoundOffNote />
    </div>
  );
}

/** Listen to some drum beats, then tap the drum the same number of times. */
export function DrumEcho({ cue, target, pad, solved, onAttempt }: { cue: Cue; target: number; pad: Instrument; solved: boolean; onAttempt: (ok: boolean, m?: Msg) => void }) {
  const { t } = useLanguage();
  const music = useMusic();
  const [taps, setTaps] = useState(0);
  const [hit, setHit] = useState(0);
  const timer = useRef<number | null>(null);
  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const tap = () => {
    if (solved) return;
    music.note(pad, 0, 0.4, 0.95);
    setHit((h) => h + 1);
    const n = taps + 1;
    setTaps(n);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (n === target) onAttempt(true);
      else onAttempt(false, { key: 'mh.tapped', params: { n } });
      if (n !== target) setTaps(0);
    }, 1500);
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <ListenButton cue={cue} size="md" onEnd={() => setTaps(0)} />
      <button
        type="button"
        data-pad={pad}
        disabled={solved}
        aria-label={t('music.tapDrum')}
        onPointerDown={(e) => {
          e.preventDefault();
          tap();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            tap();
          }
        }}
        className="no-select flex h-52 w-52 items-center justify-center rounded-full bg-white shadow-soft transition active:scale-95 disabled:opacity-70 sm:h-60 sm:w-60"
      >
        <span key={hit} className={hit ? 'anim-pop' : ''}>
          <MusicIcon id={pad} size={150} />
        </span>
      </button>
      <div className="flex min-h-10 flex-wrap justify-center gap-2" aria-live="polite" aria-label={t('music.taps', { n: taps })}>
        {Array.from({ length: taps }, (_, i) => (
          <span key={i} className="anim-pop h-8 w-8 rounded-full bg-terracotta" aria-hidden="true" />
        ))}
      </div>
    </div>
  );
}

/** Play notes on the xylophone: one named note, or a melody played back from memory. */
export function PlayBack({ inst, keys, target, cue, solved, onAttempt }: { inst: Instrument; keys: number[]; target: number[]; cue?: Cue; solved: boolean; onAttempt: (ok: boolean, m?: Msg) => void }) {
  const [pos, setPos] = useState(0);
  const [lit, setLit] = useState<number[]>([]);
  const tap = (n: number) => {
    if (solved) return;
    if (n === target[pos]) {
      if (pos + 1 >= target.length) {
        setPos(target.length);
        onAttempt(true);
      } else setPos(pos + 1);
      return;
    }
    setPos(0);
    onAttempt(false, target.length > 1 ? { key: 'mh.startAgain' } : undefined);
  };
  return (
    <div className="flex w-full flex-col items-center gap-5">
      {cue ? <ListenButton cue={cue} size="md" onSlot={(s) => setLit(s >= 0 ? [target[s]] : [])} onEnd={() => setPos(0)} /> : <SoundOffNote />}
      {target.length > 1 ? (
        <div className="flex gap-2" aria-hidden="true">
          {target.map((_, i) => (
            <span key={i} className={`h-5 w-5 rounded-full transition ${i < pos ? 'scale-110 bg-sage-deep' : 'bg-line'}`} />
          ))}
        </div>
      ) : null}
      <XylophoneBars keys={keys} inst={inst} lit={solved ? target : lit} onTap={tap} />
    </div>
  );
}

/** A creative task: make something, listen to it, then say "I'm finished". */
export function ComposeExercise({ mode, steps, solved, onAttempt }: { mode: ComposeMode; steps: number; solved: boolean; onAttempt: (ok: boolean, m?: Msg) => void }) {
  const { t } = useLanguage();
  const [ready, setReady] = useState(false);
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <Composer mode={mode} steps={steps} onReady={setReady} />
      {!solved ? (
        <Button size="lg" variant="soft" data-done="" disabled={!ready} icon={<Check className="h-6 w-6" />} onClick={() => onAttempt(true)}>
          {t('music.finished')}
        </Button>
      ) : null}
      {!ready && !solved ? <p className="text-center text-muted">{t(`music.need.${mode}`)}</p> : null}
    </div>
  );
}

/** Answer buttons for music questions. */
export function MusicChoices({ choices, answer, solved, eliminated, onPick }: { choices: Choice[]; answer: number; solved: boolean; eliminated: number[]; onPick: (v: number) => void }) {
  const { t, lang } = useLanguage();
  const kind = choices[0]?.display;
  const cols = choices.length === 2 ? 'grid-cols-2' : choices.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : kind === 'rhythm' || kind === 'melody' ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-3';
  return (
    <div role="group" className={`grid w-full max-w-3xl gap-3 ${cols}`}>
      {choices.map((c) => {
        const isAnswer = c.value === answer;
        const out = eliminated.includes(c.value);
        const showCorrect = solved && isAnswer;
        const dimmed = solved && !isAnswer;
        const label =
          kind === 'note'
            ? t('music.note', { name: noteName(c.note ?? 0, lang) })
            : kind === 'rhythm'
              ? (c.pattern ?? []).map((x) => t(x ? 'music.clap' : 'music.rest')).join(', ')
              : kind === 'melody'
                ? t('music.melodyN', { n: c.value + 1 })
                : t(`music.icon.${c.icon}`);
        const showText = kind === 'music';
        return (
          <button
            key={c.id}
            type="button"
            disabled={out || solved}
            onClick={() => onPick(c.value)}
            data-value={c.value}
            aria-label={`${label}${showCorrect ? ` – ${t('fb.correct')}` : ''}`}
            className={`no-select relative flex flex-col items-center justify-center gap-2 rounded-3xl border-[3px] bg-white p-3 shadow-soft transition-[transform,opacity,border-color,background-color] duration-200 enabled:hover:-translate-y-0.5 enabled:hover:border-dusty enabled:active:scale-95 ${
              kind === 'rhythm' || kind === 'melody' ? 'min-h-28' : 'min-h-36 sm:min-h-44'
            } ${showCorrect ? 'border-sage-deep bg-sage-soft' : 'border-line'} ${out ? 'pattern-dashed border-dashed opacity-40 shadow-none' : ''} ${dimmed ? 'opacity-50' : ''}`}
          >
            {kind === 'note' ? (
              <NoteBubble n={c.note ?? 0} label={noteName(c.note ?? 0, lang)} size={84} />
            ) : kind === 'rhythm' ? (
              <RhythmDots pattern={c.pattern ?? []} size={46} />
            ) : kind === 'melody' ? (
              <MelodyDots notes={c.notes ?? []} width={180} />
            ) : (
              <MusicIcon id={c.icon ?? ''} size={88} />
            )}
            {showText ? (
              <span className="text-center text-lg font-extrabold leading-tight sm:text-xl" aria-hidden="true">
                {label}
              </span>
            ) : null}
            {showCorrect ? (
              <span className="anim-pop absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full bg-sage-deep text-white shadow-soft" aria-hidden="true">
                <Check className="h-6 w-6" strokeWidth={3} />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
