import type { ActivityDef } from '../../types';

export const level4: ActivityDef[] = [
  { id: 'l4-recognise', subject: 'numbers', level: 4, type: 'multipleChoice', icon: 'block', questionCount: 6, config: { min: 1, max: 10, mcMode: 'listen', choiceCount: 4 } },
  { id: 'l4-back5', subject: 'numbers', level: 4, type: 'missingNumber', icon: 'star', questionCount: 6, config: { min: 1, max: 5, direction: 'down', seqLength: 5, choiceCount: 3 } },
  { id: 'l4-back10', subject: 'numbers', level: 4, type: 'missingNumber', icon: 'bird', questionCount: 6, config: { min: 1, max: 10, direction: 'down', seqLength: 5, choiceCount: 4 } },
  { id: 'l4-moreless', subject: 'numbers', level: 4, type: 'compare', icon: 'block', questionCount: 6, config: { min: 1, max: 10, compareMode: 'number' } },
  { id: 'l4-compare', subject: 'numbers', level: 4, type: 'compare', icon: 'duck', questionCount: 6, config: { min: 1, max: 10, compareMode: 'moreLess', objects: ['duck', 'apple', 'star', 'car', 'leaf'] } },
  { id: 'l4-equal', subject: 'numbers', level: 4, type: 'compare', icon: 'flower', questionCount: 6, config: { min: 1, max: 8, compareMode: 'equal', objects: ['flower', 'ball', 'apple', 'fish'] } },
  { id: 'l4-symbols', subject: 'numbers', level: 4, type: 'matchQuantity', icon: 'snail', questionCount: 6, config: { min: 1, max: 10, matchMode: 'groupToNumeral', choiceCount: 4, objects: ['snail', 'cat', 'bird', 'block', 'leaf'] } },
];
