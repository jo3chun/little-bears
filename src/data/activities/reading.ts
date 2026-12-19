import type { ActivityDef } from '../../types';

const r = (a: Omit<ActivityDef, 'subject' | 'icon'>): ActivityDef => ({ subject: 'reading', icon: 'star', ...a });

export const reading1: ActivityDef[] = [
  r({ id: 'r1-meet', level: 1, type: 'intro', emoji: '🔤', questionCount: 6, practiceOnly: true, config: { min: 0, max: 0 } }),
  r({ id: 'r1-find-upper', level: 1, type: 'letterFind', emoji: '👂', questionCount: 6, config: { min: 0, max: 0, letterCase: 'upper', choiceCount: 4 } }),
  r({ id: 'r1-find-lower', level: 1, type: 'letterFind', emoji: '🔎', questionCount: 6, config: { min: 0, max: 0, letterCase: 'lower', choiceCount: 4 } }),
  r({ id: 'r1-big-small', level: 1, type: 'letterMatch', emoji: '🧩', questionCount: 6, config: { min: 0, max: 0, variant: 'toLower', choiceCount: 4 } }),
  r({ id: 'r1-small-big', level: 1, type: 'letterMatch', emoji: '🔠', questionCount: 6, config: { min: 0, max: 0, variant: 'toUpper', choiceCount: 4 } }),
  r({ id: 'r1-abc', level: 1, type: 'letterOrder', emoji: '🚂', questionCount: 6, config: { min: 0, max: 0, letterCase: 'lower' } }),
];

export const reading2: ActivityDef[] = [
  r({ id: 'r2-meet', level: 2, type: 'intro', emoji: '🗣️', questionCount: 6, practiceOnly: true, config: { min: 0, max: 0, variant: 'sound' } }),
  r({ id: 'r2-first', level: 2, type: 'soundFirst', emoji: '🖼️', questionCount: 6, config: { min: 0, max: 0, choiceCount: 3 } }),
  r({ id: 'r2-pictures', level: 2, type: 'soundPictures', emoji: '🐝', questionCount: 6, config: { min: 0, max: 0, choiceCount: 3 } }),
  r({ id: 'r2-listen', level: 2, type: 'soundListen', emoji: '👂', questionCount: 6, config: { min: 0, max: 0, choiceCount: 3 } }),
  r({ id: 'r2-first4', level: 2, type: 'soundFirst', emoji: '🎯', questionCount: 6, config: { min: 0, max: 0, choiceCount: 4 } }),
];

export const reading3: ActivityDef[] = [
  r({ id: 'r3-first', level: 3, type: 'wordMissing', emoji: '🧩', questionCount: 6, config: { min: 0, max: 0, gap: 'first' } }),
  r({ id: 'r3-middle', level: 3, type: 'wordMissing', emoji: '🔍', questionCount: 6, config: { min: 0, max: 0, gap: 'middle' } }),
  r({ id: 'r3-build', level: 3, type: 'wordBuild', emoji: '🧱', questionCount: 6, config: { min: 0, max: 0 } }),
  r({ id: 'r3-spell', level: 3, type: 'wordSpell', emoji: '✅', questionCount: 6, config: { min: 0, max: 0 } }),
];

export const reading4: ActivityDef[] = [
  r({ id: 'r4-word', level: 4, type: 'readWord', emoji: '📝', questionCount: 6, config: { min: 0, max: 0, choiceCount: 3 } }),
  r({ id: 'r4-picture', level: 4, type: 'readPicture', emoji: '🖼️', questionCount: 6, config: { min: 0, max: 0, choiceCount: 3, words: 'all' } }),
  r({ id: 'r4-sentence', level: 4, type: 'readSentence', emoji: '📜', questionCount: 6, config: { min: 0, max: 0, choiceCount: 3 } }),
  r({ id: 'r4-yesno', level: 4, type: 'yesNo', emoji: '🤔', questionCount: 6, config: { min: 0, max: 0 } }),
];

export const reading5: ActivityDef[] = [
  r({ id: 'r5-story', level: 5, type: 'story', emoji: '📖', questionCount: 6, config: { min: 0, max: 0 } }),
  r({ id: 'r5-true', level: 5, type: 'storyTrue', emoji: '🤔', questionCount: 6, config: { min: 0, max: 0 } }),
  r({ id: 'r5-order', level: 5, type: 'storyOrder', emoji: '🔢', questionCount: 4, maxQuestions: 4, config: { min: 0, max: 0 } }),
];
