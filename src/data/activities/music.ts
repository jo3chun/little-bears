import type { ActivityDef } from '../../types';

const m = (a: Omit<ActivityDef, 'subject' | 'icon'>): ActivityDef => ({ subject: 'music', icon: 'star', ...a });
const none = { min: 0, max: 0 };

export const music1: ActivityDef[] = [
  m({ id: 'm1-sounds', level: 1, type: 'soundMatch', emoji: '🐦', questionCount: 6, config: { ...none, choiceCount: 3 } }),
  m({ id: 'm1-highlow', level: 1, type: 'highLow', emoji: '🐻', questionCount: 6, config: none }),
  m({ id: 'm1-loudquiet', level: 1, type: 'loudQuiet', emoji: '🦁', questionCount: 6, config: none }),
  m({ id: 'm1-instruments', level: 1, type: 'instrumentWhich', emoji: '🥁', questionCount: 6, config: { ...none, choiceCount: 3 } }),
];

export const music2: ActivityDef[] = [
  m({ id: 'm2-fastslow', level: 2, type: 'fastSlow', emoji: '🐇', questionCount: 6, config: none }),
  m({ id: 'm2-match', level: 2, type: 'rhythmMatch', emoji: '👏', questionCount: 6, config: none }),
  m({ id: 'm2-pattern', level: 2, type: 'rhythmPattern', emoji: '🧩', questionCount: 6, config: none }),
  m({ id: 'm2-echo', level: 2, type: 'rhythmEcho', emoji: '🥁', questionCount: 6, maxQuestions: 6, config: { min: 2, max: 5 } }),
];

export const music3: ActivityDef[] = [
  m({ id: 'm3-meet', level: 3, type: 'intro', emoji: '🎻', questionCount: 10, practiceOnly: true, config: none }),
  m({ id: 'm3-which', level: 3, type: 'instrumentWhich', emoji: '👂', questionCount: 6, config: { ...none, choiceCount: 3 } }),
  m({ id: 'm3-family', level: 3, type: 'instrumentFamily', emoji: '🎺', questionCount: 6, config: none }),
  m({ id: 'm3-name', level: 3, type: 'instrumentName', emoji: '🎸', questionCount: 6, config: { ...none, choiceCount: 3 } }),
];

export const music4: ActivityDef[] = [
  m({ id: 'm4-updown', level: 4, type: 'melodyUpDown', emoji: '🪜', questionCount: 6, config: none }),
  m({ id: 'm4-higher', level: 4, type: 'higherNote', emoji: '⬆️', questionCount: 6, config: none }),
  m({ id: 'm4-notes', level: 4, type: 'noteFind', emoji: '🎹', questionCount: 6, config: none }),
  m({ id: 'm4-echo', level: 4, type: 'melodyEcho', emoji: '🎶', questionCount: 6, maxQuestions: 6, config: { min: 0, max: 5, seqLength: 3 } }),
  m({ id: 'm4-pattern', level: 4, type: 'notePattern', emoji: '🌈', questionCount: 6, config: none }),
];

export const music5: ActivityDef[] = [
  m({ id: 'm5-copy', level: 5, type: 'melodyEcho', emoji: '🎼', questionCount: 6, maxQuestions: 5, config: { min: 0, max: 6, seqLength: 4 } }),
  m({ id: 'm5-which', level: 5, type: 'melodyMatch', emoji: '🎵', questionCount: 6, config: none }),
  m({ id: 'm5-rhythm', level: 5, type: 'compose', emoji: '🥁', questionCount: 1, maxQuestions: 1, noAssessment: true, config: { ...none, variant: 'rhythm' } }),
  m({ id: 'm5-melody', level: 5, type: 'compose', emoji: '🎹', questionCount: 1, maxQuestions: 1, noAssessment: true, config: { ...none, variant: 'melody' } }),
  m({ id: 'm5-band', level: 5, type: 'compose', emoji: '🎺', questionCount: 1, maxQuestions: 1, noAssessment: true, config: { ...none, variant: 'band' } }),
];
