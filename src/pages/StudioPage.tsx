import { useState } from 'react';
import { Play, Square, Trash2 } from 'lucide-react';
import type { Instrument } from '../services/music';
import { TopBar } from '../components/navigation/TopBar';
import { ChildNav } from '../components/navigation/ChildNav';
import { Button } from '../components/common/Button';
import { InstrumentPicker, PercussionPads, PianoKeys, XylophoneBars } from '../components/music/Instruments';
import { Composer, useSongPlayer } from '../components/music/Composer';
import { MusicIcon } from '../components/music/MusicIcon';
import { SoundOffNote } from '../components/music/MusicExercises';
import { whiteKeys } from '../services/music';
import { deleteSong } from '../services/progressService';
import { useLanguage } from '../hooks/useLanguage';
import { useProfiles } from '../hooks/useProfiles';
import { useStopMusicOnLeave } from '../hooks/useMusic';

type Tab = 'piano' | 'xylophone' | 'drums' | 'rhythm' | 'composer' | 'songs';
const tabs: { id: Tab; icon: string }[] = [
  { id: 'piano', icon: 'piano' },
  { id: 'xylophone', icon: 'xylophone' },
  { id: 'drums', icon: 'drum' },
  { id: 'rhythm', icon: 'clap' },
  { id: 'composer', icon: 'trumpet' },
  { id: 'songs', icon: 'bells' },
];

const keyboardSounds: Instrument[] = ['piano', 'guitar', 'violin', 'flute', 'trumpet', 'bells'];

/** Free play: no questions, no scores. Just instruments and songs. */
export default function StudioPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<Tab>('piano');
  const [sound, setSound] = useState<Instrument>('piano');
  useStopMusicOnLeave();

  return (
    <div className="min-h-dvh">
      <TopBar back="/learn/music" title={t('studio.title')} right={<ChildNav />} />
      <main className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 pb-12 pt-2 sm:px-6">
        <div role="tablist" aria-label={t('studio.title')} className="flex flex-wrap justify-center gap-2">
          {tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              data-tab={x.id}
              aria-selected={tab === x.id}
              onClick={() => setTab(x.id)}
              className={`flex min-h-14 items-center gap-2 rounded-2xl border-[3px] px-3 font-extrabold transition sm:px-4 ${tab === x.id ? 'border-charcoal bg-white' : 'border-line bg-white/60'}`}
            >
              <MusicIcon id={x.icon} size={32} />
              {t(`studio.tab.${x.id}`)}
            </button>
          ))}
        </div>
        <SoundOffNote />
        <p className="text-center text-lg text-muted">{t(`studio.hint.${tab}`)}</p>

        {tab === 'piano' ? (
          <>
            <InstrumentPicker value={sound} options={keyboardSounds} onChange={setSound} />
            <div className="w-full overflow-x-auto">
              <div className="mx-auto min-w-[640px] max-w-4xl">
                <PianoKeys from={0} to={24} inst={sound} />
              </div>
            </div>
          </>
        ) : null}
        {tab === 'xylophone' ? <XylophoneBars keys={whiteKeys} /> : null}
        {tab === 'drums' ? <PercussionPads /> : null}
        {tab === 'rhythm' ? <Composer key="rhythm" mode="rhythm" steps={8} studio /> : null}
        {tab === 'composer' ? <Composer key="band" mode="band" steps={16} studio /> : null}
        {tab === 'songs' ? <Songs /> : null}
      </main>
    </div>
  );
}

function Songs() {
  const { t, lang } = useLanguage();
  const { active } = useProfiles();
  const { playingId, play } = useSongPlayer();
  const [confirm, setConfirm] = useState<string | null>(null);
  const songs = active?.music?.songs ?? [];
  if (!active) return null;
  if (!songs.length) return <p className="rounded-3xl bg-white p-6 text-center text-lg shadow-soft">{t('studio.noSongs')}</p>;
  const fmt = new Intl.DateTimeFormat(lang === 'de' ? 'de-CH' : lang === 'fr' ? 'fr-CH' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return (
    <ul className="grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
      {songs.map((s, i) => (
        <li key={s.id} className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-soft">
          <span className="emoji text-4xl" aria-hidden="true">
            {s.emoji}
          </span>
          <span className="flex-1">
            <span className="block text-lg font-black">{t('studio.songN', { n: songs.length - i })}</span>
            <span className="flex items-center gap-1 text-sm text-muted">
              {s.tracks.map((tr) => (
                <MusicIcon key={tr.s} id={tr.s} size={22} />
              ))}
              <span className="ml-1">{fmt.format(s.createdAt)}</span>
            </span>
          </span>
          <Button
            size="md"
            aria-label={playingId === s.id ? t('music.stop') : t('music.play')}
            icon={playingId === s.id ? <Square className="h-5 w-5" fill="currentColor" /> : <Play className="h-5 w-5" fill="currentColor" />}
            onClick={() => play(s)}
          />
          {confirm === s.id ? (
            <Button
              variant="ghost"
              onClick={() => {
                deleteSong(active.id, s.id);
                setConfirm(null);
              }}
            >
              {t('studio.deleteYes')}
            </Button>
          ) : (
            <Button variant="ghost" aria-label={t('studio.delete')} icon={<Trash2 className="h-5 w-5" />} onClick={() => setConfirm(s.id)} />
          )}
        </li>
      ))}
    </ul>
  );
}
