import { useEffect, useRef, useState } from 'react';
import { Eraser, Play, Save, Square } from 'lucide-react';
import type { Song, SongTrack } from '../../types';
import type { Cue, Instrument, NoteEvent } from '../../services/music';
import { noteColour, noteName, whiteKeys } from '../../services/music';
import { saveSong } from '../../services/progressService';
import { pick } from '../../services/random';
import { useLanguage } from '../../hooks/useLanguage';
import { useMusic } from '../../hooks/useMusic';
import { useProfiles } from '../../hooks/useProfiles';
import { Button } from '../common/Button';
import { InstrumentPicker } from './Instruments';
import { MusicIcon } from './MusicIcon';

export type ComposeMode = 'rhythm' | 'melody' | 'band';

const rhythmRows: Instrument[] = ['drum', 'clap', 'maracas', 'tambourine'];
const bandRows: Instrument[] = ['drum', 'clap'];
const melodyInstruments: Instrument[] = ['xylophone', 'piano', 'guitar', 'violin', 'flute', 'trumpet', 'bells'];
const songEmojis = ['🎵', '🎶', '🐻', '🌈', '⭐', '🎈', '🌻', '🐝', '🍯', '🚀'];

/** Turn a song's tracks into something the music engine can play. */
export function songCue(tracks: SongTrack[], bpm: number): Cue {
  const events: NoteEvent[] = [];
  tracks.forEach((tr) =>
    tr.steps.forEach((n, i) => {
      if (n !== null) events.push({ s: tr.s, n, at: i, d: 1, v: tr.s === 'clap' || tr.s === 'maracas' ? 0.7 : 0.8, slot: i });
    }),
  );
  return { bpm, events };
}

const empty = (steps: number) => Array<number | null>(steps).fill(null);
const count = (xs: (number | null)[]) => xs.filter((x) => x !== null).length;

interface Props {
  mode: ComposeMode;
  steps: number;
  /** In the studio: tempo slider and play on repeat */
  studio?: boolean;
  onReady?: (ready: boolean) => void;
}

/** Make rhythms and melodies on a grid of coloured squares, play them, and keep them. */
export function Composer({ mode, steps, studio, onReady }: Props) {
  const { t, lang } = useLanguage();
  const music = useMusic();
  const { active } = useProfiles();
  const [inst, setInst] = useState<Instrument>(mode === 'band' ? 'piano' : 'xylophone');
  const [melody, setMelody] = useState<(number | null)[]>(() => empty(steps));
  const rows = mode === 'rhythm' ? rhythmRows : mode === 'band' ? bandRows : [];
  const [beats, setBeats] = useState<Record<string, (number | null)[]>>(() => Object.fromEntries(rows.map((r) => [r, empty(steps)])));
  const [bpm, setBpm] = useState(mode === 'rhythm' ? 110 : 100);
  const [col, setCol] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const [saved, setSaved] = useState(false);
  const timers = useRef<number[]>([]);
  const playingRef = useRef(false);

  const tracks = (): SongTrack[] => [
    ...(mode === 'rhythm' ? [] : [{ s: inst, steps: melody }]),
    ...rows.map((r) => ({ s: r, steps: beats[r] })),
  ];
  const latest = useRef({ tracks, bpm });
  latest.current = { tracks, bpm };

  const notes = count(melody);
  const hits = rows.reduce((s, r) => s + count(beats[r]), 0);
  const enough = mode === 'rhythm' ? hits >= 3 : mode === 'melody' ? notes >= 4 : notes >= 3 && hits >= 2;
  const ready = enough && played;
  useEffect(() => onReady?.(ready), [ready, onReady]);

  const clearTimers = () => {
    timers.current.forEach((x) => window.clearTimeout(x));
    timers.current = [];
  };
  const stop = () => {
    playingRef.current = false;
    clearTimers();
    music.stop();
    setPlaying(false);
    setCol(-1);
  };
  useEffect(
    () => () => {
      playingRef.current = false;
      clearTimers();
      music.stop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const pass = () => {
    const { tracks: tr, bpm: b } = latest.current;
    const h = music.cue(songCue(tr(), b));
    if (!h) {
      stop();
      return;
    }
    const ms = 60000 / b;
    clearTimers();
    for (let i = 0; i < steps; i++) timers.current.push(window.setTimeout(() => setCol(i), 60 + i * ms));
    timers.current.push(
      window.setTimeout(() => {
        setPlayed(true);
        if (playingRef.current && studio) pass();
        else stop();
      }, 60 + steps * ms),
    );
  };

  const toggle = () => {
    if (playing) return stop();
    playingRef.current = true;
    setPlaying(true);
    pass();
  };

  const setNote = (step: number, n: number) => {
    setSaved(false);
    setMelody((m) => {
      const next = [...m];
      next[step] = next[step] === n ? null : n;
      return next;
    });
    if (melody[step] !== n) music.note(inst, n, 0.4);
  };
  const toggleBeat = (row: Instrument, step: number) => {
    setSaved(false);
    const on = beats[row][step] === null;
    setBeats((b) => ({ ...b, [row]: b[row].map((x, i) => (i === step ? (on ? 0 : null) : x)) }));
    if (on) music.note(row, 0, 0.3, 0.8);
  };
  const clear = () => {
    stop();
    setMelody(empty(steps));
    setBeats(Object.fromEntries(rows.map((r) => [r, empty(steps)])));
    setPlayed(false);
    setSaved(false);
  };
  const save = () => {
    if (!active) return;
    const song: Omit<Song, 'id' | 'createdAt'> = { emoji: pick(Math.random, songEmojis), bpm, tracks: tracks().filter((tr) => count(tr.steps) > 0) };
    saveSong(active.id, song);
    setSaved(true);
  };

  const cell = steps > 8 ? 'h-8 w-8 sm:h-10 sm:w-10' : 'h-8 w-8 min-[420px]:h-10 min-[420px]:w-10 sm:h-14 sm:w-14';
  const noteRows = [...whiteKeys].reverse();

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {mode !== 'rhythm' ? <InstrumentPicker value={inst} options={melodyInstruments} onChange={setInst} /> : null}

      <div className="max-w-full overflow-x-auto rounded-3xl bg-white p-3 shadow-soft">
        <table className="border-separate border-spacing-1" role="grid" aria-label={t(`music.grid.${mode}`)}>
          <tbody>
            {mode !== 'rhythm'
              ? noteRows.map((n) => (
                  <tr key={n}>
                    <th scope="row" className="pr-1 text-right text-sm font-black" style={{ color: noteColour(n) }}>
                      {noteName(n, lang)}
                    </th>
                    {melody.map((m, i) => (
                      <td key={i}>
                        <button
                          type="button"
                          data-step={`${n}-${i}`}
                          aria-label={t('music.cell', { name: noteName(n, lang), n: i + 1 })}
                          aria-pressed={m === n}
                          onClick={() => setNote(i, n)}
                          className={`${cell} rounded-xl border-2 transition ${col === i ? 'border-charcoal' : 'border-transparent'}`}
                          style={{ background: m === n ? noteColour(n) : i % 4 === 0 ? '#EFE8DC' : '#F6F1E8' }}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : null}
            {rows.map((r) => (
              <tr key={r}>
                <th scope="row" className="pr-1">
                  <MusicIcon id={r} size={34} />
                  <span className="sr-only">{t(`music.icon.${r}`)}</span>
                </th>
                {beats[r].map((x, i) => (
                  <td key={i}>
                    <button
                      type="button"
                      data-step={`${r}-${i}`}
                      aria-label={t('music.cell', { name: t(`music.icon.${r}`), n: i + 1 })}
                      aria-pressed={x !== null}
                      onClick={() => toggleBeat(r, i)}
                      className={`${cell} flex items-center justify-center rounded-full border-2 transition ${col === i ? 'border-charcoal' : 'border-transparent'} ${x !== null ? 'bg-terracotta' : i % 4 === 0 ? 'bg-[#EFE8DC]' : 'bg-[#F6F1E8]'}`}
                    >
                      {x !== null ? <span className="h-3 w-3 rounded-full bg-white/80" aria-hidden="true" /> : null}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="lg" data-play="" icon={playing ? <Square className="h-6 w-6" fill="currentColor" /> : <Play className="h-6 w-6" fill="currentColor" />} onClick={toggle}>
          {playing ? t('music.stop') : t('music.play')}
        </Button>
        <Button variant="ghost" icon={<Eraser className="h-5 w-5" />} onClick={clear}>
          {t('music.clear')}
        </Button>
        <Button variant="soft" icon={<Save className="h-5 w-5" />} disabled={!active || saved || (notes === 0 && hits === 0)} onClick={save}>
          {saved ? t('music.saved') : t('music.save')}
        </Button>
      </div>
      {studio || mode === 'rhythm' ? (
        <label className="flex items-center gap-3 text-lg font-bold">
          <MusicIcon id="slow" size={36} />
          <span className="sr-only">{t('music.tempo')}</span>
          <input type="range" min={60} max={170} step={5} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-48 accent-[#6E5690]" />
          <MusicIcon id="fast" size={36} />
        </label>
      ) : null}
    </div>
  );
}

/** Play a saved song once, lighting up as it goes. */
export function useSongPlayer() {
  const music = useMusic();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const play = (song: Song) => {
    if (playingId === song.id) {
      music.stop();
      setPlayingId(null);
      return;
    }
    const h = music.cue(songCue(song.tracks, song.bpm), (i) => {
      if (i < 0) setPlayingId(null);
    });
    if (h) setPlayingId(song.id);
  };
  return { playingId, play };
}
