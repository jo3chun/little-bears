import { Check, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { Choice } from '../../types';
import { ObjectGroup } from '../common/ObjectGroup';
import { useLanguage } from '../../hooks/useLanguage';
import { useVisualScale } from '../../hooks/useMediaQuery';
import { MusicChoices } from '../music/MusicExercises';

interface Props {
  choices: Choice[];
  answer: number;
  solved: boolean;
  eliminated: number[];
  onPick: (value: number) => void;
}

export function ChoiceGrid({ choices, answer, solved, eliminated, onPick }: Props) {
  const { t } = useLanguage();
  const scale = useVisualScale();
  const { lang } = useLanguage();
  const kind = choices[0]?.display ?? 'numeral';
  if (kind === 'music' || kind === 'rhythm' || kind === 'note' || kind === 'melody')
    return <MusicChoices choices={choices} answer={answer} solved={solved} eliminated={eliminated} onPick={onPick} />;
  if (kind === 'letter' || kind === 'text' || kind === 'picture' || kind === 'yesno')
    return <LiteracyChoices choices={choices} answer={answer} solved={solved} eliminated={eliminated} onPick={onPick} lang={lang} />;
  const isGroup = choices.some((c) => c.display !== 'numeral');
  const isPair = choices.length === 2 && isGroup;
  const groupSize = (n: number) => Math.round((n > 5 ? 30 : n > 3 ? 40 : 52) * scale);

  return (
    <div
      role="group"
      className={
        isGroup
          ? `grid w-full gap-3 ${isPair ? 'grid-cols-1 min-[560px]:grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'}`
          : 'flex w-full flex-wrap justify-center gap-2.5 sm:gap-4'
      }
    >
      {choices.map((c) => {
        const isAnswer = c.value === answer;
        const out = eliminated.includes(c.value);
        const showCorrect = solved && isAnswer;
        const dimmed = solved && !isAnswer;
        const label =
          c.display === 'numeral'
            ? String(c.value)
            : c.display === 'side'
              ? t(c.side === 'left' ? 'ex.leftGroup' : 'ex.rightGroup', { n: c.value })
              : t('ex.groupOf', { n: c.value });
        return (
          <button
            key={c.id}
            type="button"
            disabled={out || solved}
            onClick={() => onPick(c.value)}
            aria-label={`${label}${showCorrect ? ` – ${t('fb.correct')}` : ''}`}
            className={`no-select relative flex items-center justify-center rounded-3xl border-[3px] bg-white shadow-soft transition-[transform,opacity,border-color,background-color] duration-200 enabled:hover:-translate-y-0.5 enabled:hover:border-dusty enabled:active:scale-95 ${
              c.display === 'numeral' ? 'h-[4.6rem] w-[4.6rem] min-[400px]:h-20 min-[400px]:w-20 sm:h-28 sm:w-28' : 'min-h-28 p-3 sm:min-h-40'
            } ${showCorrect ? 'border-sage-deep bg-sage-soft' : 'border-line'} ${out ? 'pattern-dashed border-dashed opacity-40 shadow-none' : ''} ${
              dimmed ? 'opacity-50' : ''
            }`}
          >
            {c.display === 'numeral' ? (
              <span className="numeral text-5xl min-[400px]:text-6xl sm:text-7xl" aria-hidden="true">
                {c.value}
              </span>
            ) : c.group ? (
              <ObjectGroup group={c.group} size={groupSize(c.group.count)} />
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

function Tick() {
  return (
    <span className="anim-pop absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full bg-sage-deep text-white shadow-soft" aria-hidden="true">
      <Check className="h-6 w-6" strokeWidth={3} />
    </span>
  );
}

/** Answers for reading and writing: letters, words or sentences, pictures, yes/no. */
function LiteracyChoices({ choices, answer, solved, eliminated, onPick, lang }: Props & { lang: string }) {
  const { t } = useLanguage();
  const kind = choices[0].display;
  const longText = kind === 'text' && choices.some((c) => (c.text ?? '').length > 12);
  const layout =
    kind === 'picture'
      ? 'grid w-full max-w-2xl grid-cols-3 gap-3'
      : kind === 'yesno'
        ? 'grid w-full max-w-xl grid-cols-2 gap-3'
        : longText
          ? 'flex w-full max-w-2xl flex-col gap-3'
          : 'flex w-full flex-wrap justify-center gap-2.5 sm:gap-4';
  return (
    <div role="group" className={layout}>
      {choices.map((c) => {
        const isAnswer = c.value === answer;
        const out = eliminated.includes(c.value);
        const showCorrect = solved && isAnswer;
        const dimmed = solved && !isAnswer;
        const label = kind === 'yesno' ? t(c.value === 1 ? 'ex.yes' : 'ex.no') : kind === 'picture' ? (c.say ?? '') : (c.text ?? '');
        const size =
          kind === 'letter'
            ? 'h-[4.6rem] min-w-[4.6rem] px-3 min-[400px]:h-20 min-[400px]:min-w-20 sm:h-28 sm:min-w-28'
            : kind === 'picture'
              ? 'aspect-square w-full'
              : kind === 'yesno'
                ? 'h-24 w-full gap-3 sm:h-28'
                : longText
                  ? 'min-h-16 w-full px-5 py-3 justify-start text-left'
                  : 'h-20 min-w-28 px-5 sm:h-24';
        return (
          <button
            key={c.id}
            type="button"
            disabled={out || solved}
            onClick={() => onPick(c.value)}
            data-value={c.value}
            aria-label={`${label}${showCorrect ? ` – ${t('fb.correct')}` : ''}`}
            className={`no-select relative flex items-center justify-center rounded-3xl border-[3px] bg-white shadow-soft transition-[transform,opacity,border-color,background-color] duration-200 enabled:hover:-translate-y-0.5 enabled:hover:border-dusty enabled:active:scale-95 ${size} ${
              showCorrect ? 'border-sage-deep bg-sage-soft' : 'border-line'
            } ${out ? 'pattern-dashed border-dashed opacity-40 shadow-none' : ''} ${dimmed ? 'opacity-50' : ''}`}
          >
            {kind === 'letter' ? (
              <span className="letter text-5xl min-[400px]:text-6xl sm:text-7xl" aria-hidden="true">
                {c.text}
              </span>
            ) : kind === 'picture' ? (
              <span className="emoji text-6xl sm:text-8xl" aria-hidden="true">
                {c.emoji}
              </span>
            ) : kind === 'yesno' ? (
              <>
                {c.value === 1 ? <ThumbsUp className="h-9 w-9 text-sage-deep" aria-hidden="true" /> : <ThumbsDown className="h-9 w-9 text-terracotta-deep" aria-hidden="true" />}
                <span className="text-3xl font-black" aria-hidden="true">
                  {label}
                </span>
              </>
            ) : (
              <span lang={lang} className={`reading font-black ${longText ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}`} aria-hidden="true">
                {c.text}
              </span>
            )}
            {showCorrect ? <Tick /> : null}
          </button>
        );
      })}
    </div>
  );
}
