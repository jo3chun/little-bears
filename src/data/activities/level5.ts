import type { ActivityDef } from '../../types';

export const level5: ActivityDef[] = [
  { id: 'l5-add', subject: 'numbers', level: 5, type: 'addition', icon: 'apple', questionCount: 6, config: { min: 1, max: 5, mathMode: 'story', choiceCount: 3, objects: ['apple', 'ball', 'flower', 'star'] } },
  { id: 'l5-sub', subject: 'numbers', level: 5, type: 'subtraction', icon: 'duck', questionCount: 6, config: { min: 1, max: 5, mathMode: 'story', choiceCount: 3, objects: ['duck', 'bird', 'fish', 'apple'] } },
  { id: 'l5-solve', subject: 'numbers', level: 5, type: 'addition', icon: 'cat', questionCount: 6, config: { min: 1, max: 8, mathMode: 'mixed', choiceCount: 4, objects: ['cat', 'car', 'leaf', 'snail', 'block'] } },
  { id: 'l5-puzzle', subject: 'numbers', level: 5, type: 'addition', icon: 'block', questionCount: 6, config: { min: 1, max: 6, mathMode: 'missingAddend', choiceCount: 4, objects: ['block', 'star', 'apple'] } },
  { id: 'l5-challenge', subject: 'numbers', level: 5, type: 'addition', icon: 'star', questionCount: 6, config: { min: 1, max: 10, mathMode: 'equation', choiceCount: 4, objects: ['star', 'ball', 'apple', 'flower'] } },
];
