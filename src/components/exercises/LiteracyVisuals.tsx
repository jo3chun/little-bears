import { BookOpen, Ear, Volume2 } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { letterName } from '../../data/literacy/letters';

/* Pictures and texts shown above the answers in reading and writing exercises. */

export function Emoji({ e, size, label }: { e: string; size: number; label?: string }) {
  return (
    <span className="emoji inline-block leading-none" style={{ fontSize: size }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {e}
    </span>
  );
}

export function LetterIntro({ upper, lower, emoji, word, onSay }: { upper: string; lower: string; emoji: string; word: string; onSay: (t: string) => void }) {
  const { t, lang } = useLanguage();
  return (
    <div className="flex w-full flex-col items-center gap-5 sm:flex-row sm:justify-center sm:gap-8">
      <button
        type="button"
        onClick={() => onSay(letterName(lang, lower))}
        aria-label={t('rx.sayLetter', { L: upper })}
        className="anim-pop flex h-44 w-56 items-center justify-center gap-3 rounded-[2rem] bg-white shadow-soft transition active:scale-95 sm:h-56 sm:w-72"
      >
        <span className="letter text-8xl font-black sm:text-9xl">{upper}</span>
        <span className="letter text-8xl font-black text-dusty-deep sm:text-9xl">{lower}</span>
      </button>
      {emoji ? (
        <button
          type="button"
          onClick={() => onSay(word)}
          aria-label={t('rx.sayWord', { w: word })}
          className="flex flex-col items-center gap-2 rounded-[2rem] bg-white px-8 py-5 shadow-soft transition active:scale-95"
        >
          <Emoji e={emoji} size={88} />
          <span className="text-3xl font-black">
            <span className="text-terracotta-deep">{word.charAt(0)}</span>
            {word.slice(1)}
          </span>
        </button>
      ) : null}
    </div>
  );
}

export function BigLetter({ text }: { text: string }) {
  return (
    <div className="anim-pop flex min-h-36 min-w-36 items-center justify-center rounded-[2rem] bg-white px-8 shadow-soft sm:min-h-44 sm:min-w-44">
      <span className="letter text-8xl font-black sm:text-9xl">{text}</span>
    </div>
  );
}

export function ListenPrompt({ onRepeat }: { onRepeat: () => void }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={onRepeat}
      aria-label={t('nav.repeat')}
      className="anim-pop flex h-32 w-32 items-center justify-center rounded-full bg-dusty-soft text-dusty-deep shadow-soft transition hover:bg-dusty active:scale-95 sm:h-40 sm:w-40"
    >
      <Ear className="h-16 w-16 sm:h-20 sm:w-20" aria-hidden="true" />
    </button>
  );
}

export function PictureCard({ emoji, word, onSay }: { emoji: string; word?: string; onSay?: (t: string) => void }) {
  const { t } = useLanguage();
  const inner = <Emoji e={emoji} size={110} />;
  if (onSay && word) {
    return (
      <button
        type="button"
        onClick={() => onSay(word)}
        aria-label={t('rx.hearWord')}
        className="anim-pop relative flex h-40 w-40 items-center justify-center rounded-[2rem] bg-white shadow-soft transition active:scale-95 sm:h-48 sm:w-48"
      >
        {inner}
        <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-dusty-soft text-dusty-deep">
          <Volume2 className="h-5 w-5" aria-hidden="true" />
        </span>
      </button>
    );
  }
  return <div className="anim-pop flex h-40 w-40 items-center justify-center rounded-[2rem] bg-white shadow-soft sm:h-48 sm:w-48">{inner}</div>;
}

function Box({ ch, missing, solved }: { ch: string | null; missing?: boolean; solved?: boolean }) {
  return (
    <span
      className={`flex h-16 min-w-14 items-center justify-center rounded-2xl px-2 sm:h-20 sm:min-w-[4.5rem] ${
        missing ? (solved ? 'anim-pop border-[3px] border-sage bg-sage-soft' : 'border-[3px] border-dashed border-dusty-deep bg-white/70') : 'bg-white shadow-soft'
      }`}
    >
      <span className="letter text-5xl font-black sm:text-6xl">{ch ?? (missing ? '?' : '')}</span>
    </span>
  );
}

export function LetterRow({ items, solvedValue }: { items: (string | null)[]; solvedValue?: string }) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap justify-center gap-2 sm:gap-3" role="img" aria-label={items.map((x) => x ?? t('ex.emptySlot')).join(', ')}>
      {items.map((x, i) => (
        <Box key={i} ch={x ?? solvedValue ?? null} missing={x === null} solved={x === null && !!solvedValue} />
      ))}
    </div>
  );
}

export function WordGap({ emoji, parts, solvedValue }: { emoji: string; parts: (string | null)[]; solvedValue?: string }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <Emoji e={emoji} size={96} />
      <LetterRow items={parts} solvedValue={solvedValue} />
    </div>
  );
}

export function TextCard({ text, size, emoji }: { text: string; size: 'word' | 'sentence'; emoji?: string }) {
  const { lang } = useLanguage();
  return (
    <div className="anim-pop flex max-w-xl flex-col items-center gap-3 rounded-[2rem] bg-white px-8 py-6 text-center shadow-soft">
      {emoji ? <Emoji e={emoji} size={64} /> : null}
      <p lang={lang} className={`reading font-black ${size === 'word' ? 'text-6xl sm:text-7xl' : 'text-3xl leading-snug sm:text-4xl'}`}>
        {text}
      </p>
    </div>
  );
}

export function StoryCard({ title, emoji, sentences, statement, onSay }: { title: string; emoji: string; sentences: string[]; statement?: string; onSay: (t: string) => void }) {
  const { t, lang } = useLanguage();
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4">
      <article className="anim-pop w-full rounded-[2rem] bg-white p-5 shadow-soft sm:p-7" lang={lang}>
        <div className="mb-3 flex items-center gap-3">
          <Emoji e={emoji} size={52} />
          <h2 className="flex-1 text-2xl font-black sm:text-3xl">{title}</h2>
          <button
            type="button"
            onClick={() => onSay(sentences.join(' '))}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-2xl border-2 border-line bg-white px-3 font-bold hover:border-dusty"
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <span className="hidden min-[420px]:inline">{t('rx.readToMe')}</span>
            <span className="sr-only min-[420px]:hidden">{t('rx.readToMe')}</span>
          </button>
        </div>
        <div className="reading space-y-1 text-2xl leading-relaxed sm:text-3xl">
          {sentences.map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        </div>
      </article>
      {statement ? (
        <p lang={lang} className="reading anim-fade rounded-2xl border-[3px] border-dashed border-dusty bg-dusty-soft px-5 py-3 text-center text-2xl font-black sm:text-3xl">
          {statement}
        </p>
      ) : null}
    </div>
  );
}
