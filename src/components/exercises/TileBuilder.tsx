import { useState } from 'react';
import type { Msg } from '../../types';
import { useLanguage } from '../../hooks/useLanguage';
import { letterName } from '../../data/literacy/letters';
import { Emoji } from './LiteracyVisuals';

interface Props {
  tokens: string[];
  tiles: string[];
  joiner: '' | ' ';
  emoji?: string;
  story?: boolean;
  prompt?: string;
  solved: boolean;
  onSay: (text: string) => void;
  onAttempt: (correct: boolean, message?: Msg) => void;
}

/**
 * Build a word from letter tiles, a sentence from word cards, or a story from sentence strips.
 * Tap the tiles in order; a right tile slides into the next gap, a wrong one wiggles.
 */
export function TileBuilder({ tokens, tiles, joiner, emoji, story, prompt, solved, onSay, onAttempt }: Props) {
  const { t, lang } = useLanguage();
  const [used, setUsed] = useState<number[]>(() => (solved ? tokens.map((_, i) => i) : []));
  const [nudge, setNudge] = useState<number | null>(null);
  const placed = solved ? tokens : used.map((i) => tiles[i]);
  const letters = joiner === '';

  const tap = (i: number) => {
    if (solved || used.includes(i)) return;
    const want = tokens[used.length];
    const tile = tiles[i];
    if (letters) onSay(letterName(lang, tile));
    else if (!story) onSay(tile);
    if (tile === want) {
      const next = [...used, i];
      setUsed(next);
      if (next.length === tokens.length) onAttempt(true);
    } else {
      setNudge(i);
      window.setTimeout(() => setNudge(null), 450);
      onAttempt(false, { key: letters ? 'lh.buildLetter' : story ? 'lh.storyOrder' : 'lh.buildWord' });
    }
  };

  const filledText = placed.join(joiner);

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {emoji && !story ? <Emoji e={emoji} size={84} /> : null}
      {prompt ? (
        <p lang={lang} className="reading rounded-2xl bg-white px-5 py-3 text-center text-2xl font-black shadow-soft sm:text-3xl">
          {solved ? prompt.replace('___', filledText) : prompt}
        </p>
      ) : null}

      <ol
        className={story ? 'flex w-full max-w-2xl flex-col gap-2' : 'flex flex-wrap justify-center gap-2 sm:gap-3'}
        aria-label={t('rx.answerSoFar', { text: filledText || '…' })}
      >
        {tokens.map((_, i) => {
          const v = placed[i];
          const filled = v !== undefined;
          return (
            <li
              key={i}
              className={`flex items-center justify-center rounded-2xl border-[3px] ${
                story ? 'min-h-14 w-full justify-start px-4 py-2 text-left' : letters ? 'h-16 min-w-14 px-2 sm:h-20 sm:min-w-[4.5rem]' : 'h-16 min-w-20 px-3 sm:h-20'
              } ${filled ? 'anim-pop border-sage bg-sage-soft' : 'border-dashed border-line bg-white/60'}`}
            >
              {story ? <span className="mr-3 text-lg font-black text-muted">{i + 1}.</span> : null}
              <span lang={lang} className={`reading font-black ${story ? 'text-xl sm:text-2xl' : letters ? 'text-5xl sm:text-6xl' : 'text-2xl sm:text-3xl'}`}>
                {v ?? ''}
              </span>
            </li>
          );
        })}
      </ol>

      <div className={story ? 'flex w-full max-w-2xl flex-col gap-2' : 'flex flex-wrap justify-center gap-2 sm:gap-3'}>
        {tiles.map((tile, i) => {
          const gone = used.includes(i) || solved;
          return (
            <button
              key={i}
              type="button"
              disabled={gone}
              onClick={() => tap(i)}
              data-tile={tile}
              aria-label={letters ? t('rx.letterTile', { L: tile }) : tile}
              className={`no-select rounded-2xl border-[3px] border-line bg-white shadow-soft transition enabled:hover:-translate-y-0.5 enabled:hover:border-dusty enabled:active:scale-95 ${
                story ? 'min-h-14 w-full px-4 py-2 text-left' : letters ? 'h-16 min-w-16 px-3 sm:h-20 sm:min-w-20' : 'h-16 px-4 sm:h-20 sm:px-5'
              } ${gone ? (story ? 'hidden' : 'pointer-events-none opacity-0') : ''} ${nudge === i ? 'anim-nudge' : ''}`}
            >
              <span lang={lang} className={`reading font-black ${story ? 'text-xl sm:text-2xl' : letters ? 'text-5xl sm:text-6xl' : 'text-2xl sm:text-3xl'}`}>
                {tile}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
