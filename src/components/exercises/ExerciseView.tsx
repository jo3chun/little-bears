import type { Exercise, Msg } from '../../types';
import { ChoiceGrid } from './ChoiceGrid';
import { BasketExercise } from './BasketExercise';
import { OrderingExercise } from './OrderingExercise';
import { BigNumeral, BigWord, EquationView, IntroView, ReferenceGroup, SequenceView, TappableGroup } from './Visuals';
import { BigLetter, LetterIntro, LetterRow, ListenPrompt, PictureCard, StoryCard, TextCard, WordGap } from './LiteracyVisuals';
import { TileBuilder } from './TileBuilder';
import { TraceBoard } from './TraceBoard';
import { DotToDot } from './DotToDot';
import { ComposeExercise, DrumEcho, InstrumentIntro, ListenButton, MusicRowView, PlayBack } from '../music/MusicExercises';

interface Props {
  ex: Exercise;
  solved: boolean;
  eliminated: number[];
  onPick: (value: number) => void;
  onAttempt: (correct: boolean, message?: Msg) => void;
  /** Say a number word aloud (used while counting) */
  onCount: (n: number) => void;
  /** Say any text aloud (letters, words, stories) */
  onSay: (text: string) => void;
  /** Read the question again */
  onRepeat: () => void;
}

/** Renders any exercise from the learning engine: the picture first, then the answers. */
export function ExerciseView({ ex, solved, eliminated, onPick, onAttempt, onCount, onSay, onRepeat }: Props) {
  const v = ex.visual;

  if (v.kind === 'intro') return <IntroView value={v.value} object={v.object} onCount={onCount} />;
  if (v.kind === 'letterIntro') return <LetterIntro upper={v.upper} lower={v.lower} emoji={v.emoji} word={v.word} onSay={onSay} />;
  if (v.kind === 'build')
    return (
      <TileBuilder
        tokens={v.tokens}
        tiles={v.tiles}
        joiner={v.joiner}
        emoji={v.emoji}
        story={v.story}
        prompt={v.prompt}
        solved={solved}
        onSay={onSay}
        onAttempt={onAttempt}
      />
    );
  if (v.kind === 'trace')
    return (
      <TraceBoard
        strokes={v.strokes}
        mode={v.mode}
        tolerance={v.tolerance}
        ruled={v.ruled}
        traveller={v.traveller}
        goal={v.goal}
        emoji={v.emoji}
        caption={v.caption}
        solved={solved}
        onAttempt={onAttempt}
        onStep={() => onCount(0)}
      />
    );
  if (v.kind === 'dots')
    return <DotToDot points={v.points} emoji={v.emoji} closed={v.closed} solved={solved} onStep={(n) => onCount(n)} onAttempt={onAttempt} />;

  if (v.kind === 'instrumentIntro') return <InstrumentIntro inst={v.inst} notes={v.notes} />;
  if (v.kind === 'drumEcho') return <DrumEcho cue={v.cue} target={v.target} pad={v.pad} solved={solved} onAttempt={onAttempt} />;
  if (v.kind === 'playBack') return <PlayBack inst={v.inst} keys={v.keys} target={v.target} cue={v.cue} solved={solved} onAttempt={onAttempt} />;
  if (v.kind === 'compose') return <ComposeExercise mode={v.mode} steps={v.steps} solved={solved} onAttempt={onAttempt} />;

  if (ex.type === 'dragDrop' && v.kind === 'basket') {
    return (
      <BasketExercise
        object={v.object}
        available={v.available}
        target={v.target}
        solved={solved}
        onCount={onCount}
        onAttempt={onAttempt}
      />
    );
  }

  if (ex.type === 'ordering' && v.kind === 'ordering') {
    return (
      <OrderingExercise
        numbers={v.numbers}
        expected={ex.answerSequence ?? []}
        solved={solved}
        onPlace={onCount}
        onAttempt={onAttempt}
      />
    );
  }

  let picture = null;
  switch (v.kind) {
    case 'group':
      picture =
        ex.type === 'compare' ? (
          <ReferenceGroup group={v.group} />
        ) : v.tappable ? (
          <TappableGroup group={v.group} showNumbers={ex.level <= 2} onCount={onCount} />
        ) : (
          <ReferenceGroup group={v.group} />
        );
      break;
    case 'numeral':
      picture = <BigNumeral value={v.value} />;
      break;
    case 'word':
      picture = <BigWord value={v.value} />;
      break;
    case 'sequence':
      picture = <SequenceView items={v.items} solvedValue={solved ? ex.answer : undefined} />;
      break;
    case 'equation':
      picture = <EquationView ex={ex} solved={solved} />;
      break;
    case 'letter':
      picture = <BigLetter text={v.text} />;
      break;
    case 'listen':
      picture = <ListenPrompt onRepeat={onRepeat} />;
      break;
    case 'picture': {
      const word = ex.type === 'soundFirst' || ex.type === 'wordSpell' ? (ex.speech?.params?.w as string | undefined) : undefined;
      picture = <PictureCard emoji={v.emoji} word={word} onSay={word ? onSay : undefined} />;
      break;
    }
    case 'letterRow':
      picture = <LetterRow items={v.items} solvedValue={solved ? ex.choices[ex.answer]?.text : undefined} />;
      break;
    case 'wordGap':
      picture = <WordGap emoji={v.emoji} parts={v.parts} solvedValue={solved ? ex.choices[ex.answer]?.text : undefined} />;
      break;
    case 'text':
      picture = <TextCard text={v.text} size={v.size} emoji={v.emoji} />;
      break;
    case 'musicListen': {
      const beats = v.show && v.show.length === 0 ? Math.round(Math.max(...v.cue.events.map((e) => e.at), 0)) + 1 : undefined;
      picture = <ListenButton cue={v.cue} show={v.show} beats={beats && beats < 4 ? 4 : beats} />;
      break;
    }
    case 'musicRow': {
      const c = solved ? ex.choices.find((x) => x.value === ex.answer) : undefined;
      picture = <MusicRowView items={v.items} cue={v.cue} solvedItem={c ? (c.note !== undefined ? { note: c.note } : { icon: c.icon }) : undefined} />;
      break;
    }
    case 'story':
      picture = <StoryCard title={v.title} emoji={v.emoji} sentences={v.sentences} statement={v.statement} onSay={onSay} />;
      break;
    default:
      picture = null;
  }

  return (
    <div className="flex w-full flex-col items-center gap-6 sm:gap-8">
      {picture ? <div className="flex w-full justify-center">{picture}</div> : null}
      <ChoiceGrid choices={ex.choices} answer={ex.answer} solved={solved} eliminated={eliminated} onPick={onPick} />
    </div>
  );
}
