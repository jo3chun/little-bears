import type { ActivityDef, LevelDef, LevelId, LevelKey, Subject } from '../types';
import { level1 } from './activities/level1';
import { level2 } from './activities/level2';
import { level3 } from './activities/level3';
import { level4 } from './activities/level4';
import { level5 } from './activities/level5';
import { reading1, reading2, reading3, reading4, reading5 } from './activities/reading';
import { writing1, writing2, writing3, writing4, writing5 } from './activities/writing';
import { music1, music2, music3, music4, music5 } from './activities/music';

export const ASSESSMENT_ID = 'assessment';

export interface SubjectDef {
  id: Subject;
  color: string;
  softColor: string;
  deep: string;
  emoji: string;
}

export const subjects: SubjectDef[] = [
  { id: 'numbers', color: '#A8B9A0', softColor: '#EEF2EA', deep: '#5F7657', emoji: '🔢' },
  { id: 'reading', color: '#A9C3D5', softColor: '#EAF1F6', deep: '#4C6D84', emoji: '📖' },
  { id: 'writing', color: '#D99A82', softColor: '#F7E8E1', deep: '#9C5239', emoji: '✏️' },
  { id: 'music', color: '#B9A3CF', softColor: '#F1ECF6', deep: '#6E5690', emoji: '🎵' },
];

export const subjectIds: Subject[] = ['numbers', 'reading', 'writing', 'music'];
export const isSubject = (s: unknown): s is Subject => typeof s === 'string' && (subjectIds as string[]).includes(s);
export const getSubject = (s: Subject): SubjectDef => subjects.find((x) => x.id === s)!;

const palette = [
  { color: '#A8B9A0', softColor: '#EEF2EA' },
  { color: '#A9C3D5', softColor: '#EAF1F6' },
  { color: '#E5C77A', softColor: '#FAF2DD' },
  { color: '#D99A82', softColor: '#F7E8E1' },
  { color: '#8FA7B8', softColor: '#E7EDF1' },
];

const make = (subject: Subject, id: LevelId, activities: ActivityDef[], extra: Partial<LevelDef>): LevelDef => ({
  id,
  subject,
  key: `${subject}-${id}`,
  ...palette[id - 1],
  icon: 'star',
  numbers: [0, 0],
  activities,
  assessmentCount: 10,
  badgeId: `${subject}-${id}`,
  ...extra,
});

export const levels: LevelDef[] = [
  make('numbers', 1, level1, { icon: 'block', numbers: [1, 3], badgeId: 'number-explorer' }),
  make('numbers', 2, level2, { icon: 'duck', numbers: [1, 5], badgeId: 'five-little-counters' }),
  make('numbers', 3, level3, { icon: 'star', numbers: [1, 10], badgeId: 'number-champion' }),
  make('numbers', 4, level4, { icon: 'flower', numbers: [1, 10], badgeId: 'counting-master' }),
  make('numbers', 5, level5, { icon: 'apple', numbers: [1, 10], badgeId: 'little-mathematician' }),
  make('reading', 1, reading1, { art: 'A a', badgeId: 'letter-friend' }),
  make('reading', 2, reading2, { art: '🐝 B', badgeId: 'sound-detective' }),
  make('reading', 3, reading3, { art: 'c·a·t', badgeId: 'word-builder' }),
  make('reading', 4, reading4, { art: '📝', badgeId: 'super-reader' }),
  make('reading', 5, reading5, { art: '📖', assessmentCount: 8, badgeId: 'story-star' }),
  make('writing', 1, writing1, { art: '🐝 ┈ 🌸', assessmentCount: 6, badgeId: 'steady-hand' }),
  make('writing', 2, writing2, { art: '◯ △ ▢', assessmentCount: 6, badgeId: 'line-artist' }),
  make('writing', 3, writing3, { art: 'Aa', assessmentCount: 8, badgeId: 'letter-writer' }),
  make('writing', 4, writing4, { art: '✍️', assessmentCount: 6, badgeId: 'word-writer' }),
  make('writing', 5, writing5, { art: '📝', assessmentCount: 6, badgeId: 'little-author' }),
  make('music', 1, music1, { art: '🐦 🐻', assessmentCount: 8, badgeId: 'sound-explorer' }),
  make('music', 2, music2, { art: '👏 👏', assessmentCount: 8, badgeId: 'rhythm-star' }),
  make('music', 3, music3, { art: '🎻 🥁', assessmentCount: 8, badgeId: 'instrument-explorer' }),
  make('music', 4, music4, { art: '🎶', assessmentCount: 8, badgeId: 'melody-master' }),
  make('music', 5, music5, { art: '🎼', assessmentCount: 6, badgeId: 'little-composer' }),
];

export const levelIds: LevelId[] = [1, 2, 3, 4, 5];

export const levelKey = (subject: Subject, id: LevelId): LevelKey => `${subject}-${id}`;

export function levelsOf(subject: Subject): LevelDef[] {
  return levels.filter((l) => l.subject === subject);
}

export function getLevel(subject: Subject, id: number): LevelDef | undefined {
  return levels.find((l) => l.subject === subject && l.id === id);
}

export function getActivity(id: string): ActivityDef | undefined {
  for (const l of levels) {
    const a = l.activities.find((x) => x.id === id);
    if (a) return a;
  }
  return undefined;
}

export const allActivities: ActivityDef[] = levels.flatMap((l) => l.activities);

export function isLevelId(n: number): n is LevelId {
  return n === 1 || n === 2 || n === 3 || n === 4 || n === 5;
}

/** i18n key prefix for a level: numbers keep their original keys. */
export const levelPrefix = (subject: Subject, id: LevelId): string => (subject === 'numbers' ? `level.${id}` : `level.${subject}.${id}`);
