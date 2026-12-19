import type { AchievementDef, Subject } from '../types';

export interface Achievement extends AchievementDef {
  /** Which subject the badge belongs to (none for badges about all learning) */
  subject?: Subject;
}

export const achievements: Achievement[] = [
  { id: 'first-star', icon: 'star', color: '#E5C77A' },
  { id: 'perfect-round', icon: 'flower', color: '#D99A82' },
  { id: 'ten-stars', icon: 'star', color: '#A9C3D5' },
  { id: 'fifty-stars', icon: 'star', color: '#A8B9A0' },
  { id: 'hundred-stars', icon: 'star', emoji: '🌟', color: '#E5C77A' },
  { id: 'all-rounder', icon: 'star', emoji: '🌈', color: '#A9C3D5' },
  { id: 'number-explorer', icon: 'block', color: '#A8B9A0', subject: 'numbers' },
  { id: 'five-little-counters', icon: 'duck', color: '#A9C3D5', subject: 'numbers' },
  { id: 'number-champion', icon: 'star', color: '#E5C77A', subject: 'numbers' },
  { id: 'counting-master', icon: 'flower', color: '#D99A82', subject: 'numbers' },
  { id: 'little-mathematician', icon: 'apple', color: '#8FA7B8', subject: 'numbers' },
  { id: 'little-genius', icon: 'bird', color: '#343A35', subject: 'numbers' },
  { id: 'letter-friend', icon: 'star', emoji: '🔤', color: '#A8B9A0', subject: 'reading' },
  { id: 'sound-detective', icon: 'star', emoji: '🔎', color: '#A9C3D5', subject: 'reading' },
  { id: 'word-builder', icon: 'star', emoji: '🧱', color: '#E5C77A', subject: 'reading' },
  { id: 'super-reader', icon: 'star', emoji: '🦸', color: '#D99A82', subject: 'reading' },
  { id: 'story-star', icon: 'star', emoji: '📖', color: '#8FA7B8', subject: 'reading' },
  { id: 'bookworm', icon: 'star', emoji: '🐛', color: '#343A35', subject: 'reading' },
  { id: 'steady-hand', icon: 'star', emoji: '🐝', color: '#A8B9A0', subject: 'writing' },
  { id: 'line-artist', icon: 'star', emoji: '🌈', color: '#A9C3D5', subject: 'writing' },
  { id: 'letter-writer', icon: 'star', emoji: '✏️', color: '#E5C77A', subject: 'writing' },
  { id: 'word-writer', icon: 'star', emoji: '✍️', color: '#D99A82', subject: 'writing' },
  { id: 'little-author', icon: 'star', emoji: '📝', color: '#8FA7B8', subject: 'writing' },
  { id: 'pencil-pro', icon: 'star', emoji: '🏆', color: '#343A35', subject: 'writing' },
  { id: 'sound-explorer', icon: 'star', emoji: '👂', color: '#A8B9A0', subject: 'music' },
  { id: 'rhythm-star', icon: 'star', emoji: '👏', color: '#A9C3D5', subject: 'music' },
  { id: 'instrument-explorer', icon: 'star', emoji: '🎻', color: '#E5C77A', subject: 'music' },
  { id: 'melody-master', icon: 'star', emoji: '🎶', color: '#D99A82', subject: 'music' },
  { id: 'little-composer', icon: 'star', emoji: '🎼', color: '#8FA7B8', subject: 'music' },
  { id: 'music-maestro', icon: 'star', emoji: '🏆', color: '#343A35', subject: 'music' },
  { id: 'little-learner', icon: 'star', emoji: '🐻', color: '#E5C77A' },
];
