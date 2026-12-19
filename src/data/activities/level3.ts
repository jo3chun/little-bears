import type { ActivityDef } from '../../types';

export const level3: ActivityDef[] = [
  { id: 'l3-count', subject: 'numbers', level: 3, type: 'countObjects', icon: 'star', questionCount: 6, config: { min: 5, max: 10, tappable: true, choiceCount: 4, objects: ['star', 'apple', 'leaf', 'block', 'ball', 'fish'] } },
  { id: 'l3-order', subject: 'numbers', level: 3, type: 'ordering', icon: 'block', questionCount: 5, config: { min: 1, max: 10, direction: 'up', seqLength: 5 } },
  { id: 'l3-missing', subject: 'numbers', level: 3, type: 'missingNumber', icon: 'leaf', questionCount: 6, config: { min: 1, max: 10, direction: 'up', seqLength: 5, choiceCount: 4 } },
  { id: 'l3-forward', subject: 'numbers', level: 3, type: 'multipleChoice', icon: 'car', questionCount: 6, config: { min: 1, max: 9, mcMode: 'after', choiceCount: 4 } },
  { id: 'l3-match', subject: 'numbers', level: 3, type: 'matchQuantity', icon: 'apple', questionCount: 6, config: { min: 3, max: 10, matchMode: 'numeralToGroup', choiceCount: 3, objects: ['apple', 'flower', 'ball', 'star'] } },
  { id: 'l3-sequence', subject: 'numbers', level: 3, type: 'missingNumber', icon: 'block', questionCount: 6, config: { min: 1, max: 10, direction: 'up', seqLength: 6, choiceCount: 4 } },
];
