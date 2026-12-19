import type { ActivityDef } from '../../types';

export const level2: ActivityDef[] = [
  { id: 'l2-count5', subject: 'numbers', level: 2, type: 'countObjects', icon: 'ball', questionCount: 6, config: { min: 2, max: 5, tappable: true, choiceCount: 3, objects: ['ball', 'apple', 'block', 'star', 'leaf'] } },
  { id: 'l2-match', subject: 'numbers', level: 2, type: 'matchQuantity', icon: 'flower', questionCount: 6, config: { min: 1, max: 5, matchMode: 'numeralToGroup', choiceCount: 3, objects: ['flower', 'car', 'apple', 'star'] } },
  { id: 'l2-animals', subject: 'numbers', level: 2, type: 'countObjects', icon: 'cat', questionCount: 6, config: { min: 1, max: 5, tappable: true, rotateObjects: true, choiceCount: 3, objects: ['duck', 'cat', 'fish', 'bird', 'snail'] } },
  { id: 'l2-more', subject: 'numbers', level: 2, type: 'compare', icon: 'apple', questionCount: 6, config: { min: 1, max: 5, compareMode: 'more', objects: ['apple', 'ball', 'duck', 'flower'] } },
  { id: 'l2-basket', subject: 'numbers', level: 2, type: 'dragDrop', icon: 'apple', questionCount: 5, config: { min: 2, max: 5, objects: ['apple', 'ball', 'flower', 'fish', 'block'] } },
  { id: 'l2-missing', subject: 'numbers', level: 2, type: 'missingNumber', icon: 'block', questionCount: 6, config: { min: 1, max: 5, direction: 'up', seqLength: 5, choiceCount: 3 } },
];
