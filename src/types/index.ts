import type { Cue, Instrument, SoundId } from '../services/music';

export type Lang = 'en' | 'de' | 'fr';

export type LevelId = 1 | 2 | 3 | 4 | 5;

/** The learning worlds of Little Bears. */
export type Subject = 'numbers' | 'reading' | 'writing' | 'music';

/** A level within a subject, e.g. "reading-2". */
export type LevelKey = `${Subject}-${LevelId}`;

export type ObjectKind =
  | 'apple'
  | 'block'
  | 'star'
  | 'flower'
  | 'ball'
  | 'duck'
  | 'fish'
  | 'cat'
  | 'bird'
  | 'leaf'
  | 'car'
  | 'snail';

export type ExerciseType =
  | 'intro'
  | 'multipleChoice'
  | 'countObjects'
  | 'matchQuantity'
  | 'dragDrop'
  | 'missingNumber'
  | 'ordering'
  | 'compare'
  | 'addition'
  | 'subtraction'
  /* reading */
  | 'letterFind'
  | 'letterMatch'
  | 'letterOrder'
  | 'soundFirst'
  | 'soundPictures'
  | 'soundListen'
  | 'wordMissing'
  | 'wordBuild'
  | 'wordSpell'
  | 'readWord'
  | 'readPicture'
  | 'readSentence'
  | 'yesNo'
  | 'story'
  | 'storyOrder'
  | 'storyTrue'
  /* writing */
  | 'trace'
  | 'dots'
  | 'spell'
  | 'sentenceBuild'
  | 'punctuation'
  /* music */
  | 'soundMatch'
  | 'highLow'
  | 'loudQuiet'
  | 'instrumentWhich'
  | 'fastSlow'
  | 'rhythmMatch'
  | 'rhythmPattern'
  | 'rhythmEcho'
  | 'instrumentFamily'
  | 'instrumentName'
  | 'melodyUpDown'
  | 'higherNote'
  | 'noteFind'
  | 'melodyEcho'
  | 'notePattern'
  | 'melodyMatch'
  | 'compose';

/** A translatable message: a key into the language dictionary plus parameters. */
export interface Msg {
  key: string;
  params?: MsgParams;
}

export interface MsgParams {
  n?: number;
  a?: number;
  b?: number;
  c?: number;
  obj?: ObjectKind;
  word?: number;
  [extra: string]: string | number | undefined;
}

export interface Group {
  object: ObjectKind;
  count: number;
}

export type Visual =
  | { kind: 'intro'; value: number; object: ObjectKind }
  | { kind: 'group'; group: Group; tappable: boolean }
  | { kind: 'numeral'; value: number }
  | { kind: 'word'; value: number }
  | { kind: 'groupPair'; left: Group; right: Group }
  | { kind: 'sequence'; items: (number | null)[]; direction: 'up' | 'down' }
  | { kind: 'equation'; a: number; b: number; op: '+' | '-'; object: ObjectKind; missing: 'c' | 'b' }
  | { kind: 'basket'; object: ObjectKind; available: number; target: number }
  | { kind: 'ordering'; numbers: number[]; direction: 'up' | 'down' }
  /* reading & writing */
  | { kind: 'letterIntro'; upper: string; lower: string; emoji: string; word: string }
  | { kind: 'letter'; text: string }
  | { kind: 'listen' }
  | { kind: 'picture'; emoji: string; caption?: string }
  | { kind: 'letterRow'; items: (string | null)[] }
  | { kind: 'wordGap'; emoji: string; parts: (string | null)[]; full: string }
  | { kind: 'text'; text: string; emoji?: string; size: 'word' | 'sentence' }
  | { kind: 'story'; emoji: string; title: string; sentences: string[]; statement?: string }
  | { kind: 'build'; tokens: string[]; tiles: string[]; joiner: '' | ' '; emoji?: string; story?: boolean; prompt?: string; say?: string }
  | { kind: 'trace'; strokes: TraceStroke[]; mode: TraceMode; tolerance: number; ruled?: boolean; emoji?: string; caption?: string; traveller?: string; goal?: string }
  | { kind: 'dots'; points: [number, number][]; emoji: string; closed: boolean }
  /* music */
  | { kind: 'musicListen'; cue: Cue; show?: string[] }
  | { kind: 'musicRow'; items: (MusicItem | null)[]; cue: Cue }
  | { kind: 'instrumentIntro'; inst: Instrument; notes: number[] }
  | { kind: 'drumEcho'; cue: Cue; target: number; pad: Instrument }
  | { kind: 'playBack'; inst: Instrument; keys: number[]; target: number[]; cue?: Cue }
  | { kind: 'compose'; mode: 'rhythm' | 'melody' | 'band'; steps: number }
  | { kind: 'none' };

/** One picture in a music row: an instrument or sound picture, or a coloured note. */
export interface MusicItem {
  icon?: string;
  note?: number;
}

/** A tracing path in drawing units: sampled points, in drawing order. */
export interface TraceStroke {
  points: [number, number][];
  /** A dot (like the dot on i) is tapped, not traced. */
  dot?: boolean;
}

/** road: wide path with a traveller; guide: dotted guide; faint: hardly visible guide (writing from memory). */
export type TraceMode = 'road' | 'guide' | 'faint';

export type ChoiceDisplay = 'numeral' | 'group' | 'side' | 'letter' | 'text' | 'picture' | 'yesno' | 'music' | 'rhythm' | 'note' | 'melody';

export interface Choice {
  id: string;
  value: number;
  display: ChoiceDisplay;
  /** For group choices */
  group?: Group;
  /** For side choices (compare) */
  side?: 'left' | 'right';
  /** For letter, text and yes/no choices */
  text?: string;
  /** For picture choices */
  emoji?: string;
  /** Read-aloud / accessible name for picture choices */
  say?: string;
  /** Music: picture id (instrument, sound, high, low …) */
  icon?: string;
  /** Music: a rhythm (1 = clap, 0 = rest) */
  pattern?: number[];
  /** Music: a note, or a little melody */
  note?: number;
  notes?: number[];
}

export interface Exercise {
  id: string;
  subject: Subject;
  level: LevelId;
  activityId: string;
  type: ExerciseType;
  question: Msg;
  /** Optional short helper line under the question (e.g. "Touch each one to count") */
  helper?: Msg;
  /** Spoken version of the question when it should differ from the written one */
  speech?: Msg;
  /** For numeric/choice exercises: the value of the correct choice. For ordering: unused. */
  answer: number;
  /** For ordering exercises: the expected sequence. For dragDrop: the target count. */
  answerSequence?: number[];
  choices: Choice[];
  visual: Visual;
  difficulty: 1 | 2 | 3;
  hint: Msg;
  praise: Msg;
  /** Number this exercise mostly practises; used to find numbers a child struggles with. */
  focusNumber: number;
  /** Letter this exercise mostly practises (reading and writing), lower case. */
  focusLetter?: string;
  /** Signature used to avoid repeating the exact same question in a session */
  signature: string;
  /** Intro exercises are not scored */
  scored: boolean;
  /** In a final assessment: the activity this question was drawn from */
  sourceActivityId?: string;
}

export interface GenConfig {
  min: number;
  max: number;
  objects?: ObjectKind[];
  choiceCount?: number;
  /** compare: 'more' | 'less' | 'equal' | 'number' | 'mixed' */
  compareMode?: 'more' | 'less' | 'equal' | 'number' | 'mixed' | 'moreLess';
  direction?: 'up' | 'down';
  seqLength?: number;
  /** multipleChoice variants */
  mcMode?: 'wordToNumeral' | 'findNumber' | 'after' | 'before' | 'listen';
  /** matchQuantity variants */
  matchMode?: 'numeralToGroup' | 'groupToNumeral';
  /** addition/subtraction puzzles */
  mathMode?: 'story' | 'equation' | 'missingAddend' | 'mixed';
  tappable?: boolean;
  /** Use a different object for each question */
  rotateObjects?: boolean;
  /* reading & writing */
  letterCase?: 'upper' | 'lower' | 'pair';
  /** Which word list to draw from: short regular words or all picture words */
  words?: 'short' | 'all';
  gap?: 'first' | 'middle';
  /** Tracing content */
  trace?: 'roadStraight' | 'roadCurvy' | 'roadZigzag' | 'lines' | 'curves' | 'circles' | 'shapes' | 'upper' | 'lower' | 'pair' | 'word' | 'sentence';
  traceMode?: TraceMode;
  /** Small variations of one exercise type (e.g. 'upper' or 'lower') */
  variant?: string;
}

export interface ActivityDef {
  id: string;
  subject: Subject;
  level: LevelId;
  /** i18n key prefix: activity.<id>.title / .desc */
  type: ExerciseType;
  icon: ObjectKind;
  /** Picture for reading and writing activities (shown instead of icon) */
  emoji?: string;
  questionCount: number;
  /** Upper limit for long activities such as tracing sentences */
  maxQuestions?: number;
  config: GenConfig;
  /** Not scored, only exposure (e.g. Meet the numbers) */
  practiceOnly?: boolean;
  /** Creative activities stay out of the level's final check */
  noAssessment?: boolean;
}

export interface LevelDef {
  id: LevelId;
  subject: Subject;
  key: LevelKey;
  /** Short picture for the level card (reading and writing) */
  art?: string;
  color: string;
  softColor: string;
  icon: ObjectKind;
  numbers: [number, number];
  activities: ActivityDef[];
  assessmentCount: number;
  badgeId: string;
}

export interface AchievementDef {
  id: string;
  icon: ObjectKind;
  emoji?: string;
  color: string;
}

/* ---------- Persistent data ---------- */

export interface ActivityProgress {
  completed: boolean;
  bestStars: number;
  bestAccuracy: number;
  attempts: number;
  lastPlayed?: number;
}

export interface AssessmentProgress {
  passed: boolean;
  bestScore: number;
  attempts: number;
  passedAt?: number;
}

export interface AnswerStat {
  correct: number;
  incorrect: number;
}

export interface SessionRecord {
  id: string;
  subject: Subject;
  level: LevelId;
  activityId: string;
  startedAt: number;
  durationMs: number;
  scored: number;
  correctFirstTry: number;
  accuracy: number;
  stars: number;
  completed: boolean;
}

export interface EarnedBadge {
  id: string;
  earnedAt: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  avatar: ObjectKind;
  createdAt: number;
  activities: Record<string, ActivityProgress>;
  assessments: Partial<Record<LevelKey, AssessmentProgress>>;
  levelStats: Partial<Record<LevelKey, AnswerStat>>;
  numberStats: Record<string, AnswerStat>;
  /** First-try results per letter (reading and writing) */
  letterStats: Record<string, AnswerStat>;
  activityStats: Record<string, AnswerStat>;
  badges: EarnedBadge[];
  history: SessionRecord[];
  /** ms of active learning per local date (YYYY-MM-DD) */
  timeByDay: Record<string, number>;
  /** Levels a parent unlocked manually */
  unlockedLevels: LevelKey[];
  /** Music: instruments heard and songs made */
  music?: MusicProgress;
}

export interface SongTrack {
  s: SoundId;
  /** One entry per step: a note (or 0 for drums), or null for silence */
  steps: (number | null)[];
}

export interface Song {
  id: string;
  createdAt: number;
  emoji: string;
  bpm: number;
  tracks: SongTrack[];
}

export interface MusicProgress {
  heard: string[];
  songs: Song[];
}

export interface Settings {
  /** Quick mute from the top bar (silences speech and sounds) */
  muted: boolean;
  speechEnabled: boolean;
  soundEnabled: boolean;
  volume: number;
  speechRate: number;
  autoSpeak: boolean;
  masteryThreshold: number;
  questionsPerActivity: number;
  /** Voice chosen by a parent per language (voice name); empty = best available */
  voiceNames?: Partial<Record<Lang, string>>;
  /** Use the natural AI voice when the app is hosted with it (default on) */
  aiVoice?: boolean;
}

export interface AppData {
  version: 1;
  language: Lang;
  settings: Settings;
  profiles: ChildProfile[];
  activeProfileId: string | null;
  /** When the data last changed (used to pick the newest copy when syncing) */
  savedAt?: number;
}
