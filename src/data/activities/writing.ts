import type { ActivityDef } from '../../types';

const w = (a: Omit<ActivityDef, 'subject' | 'icon'>): ActivityDef => ({ subject: 'writing', icon: 'leaf', ...a });

export const writing1: ActivityDef[] = [
  w({ id: 'w1-straight', level: 1, type: 'trace', emoji: '🐝', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, trace: 'roadStraight' } }),
  w({ id: 'w1-curvy', level: 1, type: 'trace', emoji: '🐌', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, trace: 'roadCurvy' } }),
  w({ id: 'w1-dots', level: 1, type: 'dots', emoji: '⭐', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0 } }),
  w({ id: 'w1-zigzag', level: 1, type: 'trace', emoji: '⚡', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, trace: 'roadZigzag' } }),
];

export const writing2: ActivityDef[] = [
  w({ id: 'w2-lines', level: 2, type: 'trace', emoji: '📏', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, trace: 'lines' } }),
  w({ id: 'w2-curves', level: 2, type: 'trace', emoji: '🌈', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, trace: 'curves' } }),
  w({ id: 'w2-circles', level: 2, type: 'trace', emoji: '⭕', questionCount: 5, maxQuestions: 5, config: { min: 0, max: 0, trace: 'circles' } }),
  w({ id: 'w2-shapes', level: 2, type: 'trace', emoji: '🔺', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, trace: 'shapes' } }),
];

export const writing3: ActivityDef[] = [
  w({ id: 'w3-upper', level: 3, type: 'trace', emoji: '🅰️', questionCount: 6, config: { min: 0, max: 0, trace: 'upper' } }),
  w({ id: 'w3-lower', level: 3, type: 'trace', emoji: '✏️', questionCount: 6, config: { min: 0, max: 0, trace: 'lower' } }),
  w({ id: 'w3-pair', level: 3, type: 'trace', emoji: '👫', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, trace: 'pair' } }),
  w({ id: 'w3-memory', level: 3, type: 'trace', emoji: '🧠', questionCount: 6, config: { min: 0, max: 0, trace: 'lower', traceMode: 'faint' } }),
];

export const writing4: ActivityDef[] = [
  w({ id: 'w4-trace', level: 4, type: 'trace', emoji: '✍️', questionCount: 4, maxQuestions: 5, config: { min: 0, max: 0, trace: 'word' } }),
  w({ id: 'w4-copy', level: 4, type: 'trace', emoji: '📝', questionCount: 4, maxQuestions: 5, config: { min: 0, max: 0, trace: 'word', traceMode: 'faint' } }),
  w({ id: 'w4-spell', level: 4, type: 'spell', emoji: '🔤', questionCount: 6, config: { min: 0, max: 0 } }),
];

export const writing5: ActivityDef[] = [
  w({ id: 'w5-build', level: 5, type: 'sentenceBuild', emoji: '🧱', questionCount: 6, config: { min: 0, max: 0 } }),
  w({ id: 'w5-finish', level: 5, type: 'spell', emoji: '✏️', questionCount: 6, config: { min: 0, max: 0, variant: 'sentence' } }),
  w({ id: 'w5-punct', level: 5, type: 'punctuation', emoji: '❗', questionCount: 6, config: { min: 0, max: 0 } }),
  w({ id: 'w5-trace', level: 5, type: 'trace', emoji: '🖊️', questionCount: 3, maxQuestions: 4, config: { min: 0, max: 0, trace: 'sentence' } }),
  w({ id: 'w5-story', level: 5, type: 'sentenceBuild', emoji: '📖', questionCount: 5, maxQuestions: 6, config: { min: 0, max: 0, variant: 'story' } }),
];
