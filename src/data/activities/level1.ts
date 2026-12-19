import type { ActivityDef } from '../../types';

export const level1: ActivityDef[] = [
  { id: 'l1-meet', subject: 'numbers', level: 1, type: 'intro', icon: 'block', questionCount: 3, practiceOnly: true, config: { min: 1, max: 3 } },
  { id: 'l1-say', subject: 'numbers', level: 1, type: 'multipleChoice', icon: 'star', questionCount: 6, config: { min: 1, max: 3, mcMode: 'wordToNumeral', choiceCount: 3 } },
  { id: 'l1-touch', subject: 'numbers', level: 1, type: 'countObjects', icon: 'apple', questionCount: 6, config: { min: 1, max: 3, tappable: true, choiceCount: 3, objects: ['apple', 'ball', 'star', 'block'] } },
  { id: 'l1-match', subject: 'numbers', level: 1, type: 'matchQuantity', icon: 'flower', questionCount: 6, config: { min: 1, max: 3, matchMode: 'numeralToGroup', choiceCount: 3, objects: ['flower', 'apple', 'leaf', 'ball'] } },
  { id: 'l1-find', subject: 'numbers', level: 1, type: 'multipleChoice', icon: 'block', questionCount: 6, config: { min: 1, max: 3, mcMode: 'findNumber', choiceCount: 3 } },
  { id: 'l1-groups', subject: 'numbers', level: 1, type: 'countObjects', icon: 'duck', questionCount: 6, config: { min: 1, max: 3, tappable: true, rotateObjects: true, choiceCount: 3, objects: ['apple', 'duck', 'flower', 'car', 'fish', 'snail'] } },
];
