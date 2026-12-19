import { useMemo } from 'react';
import type { ChildProfile, LevelKey, Subject } from '../types';
import {
  currentLevel,
  isActivityComplete,
  isAssessmentOpen,
  isLevelPassed,
  isLevelUnlocked,
  levelProgress,
  overallProgress,
  totalStars,
} from '../services/progressService';
import { useProfiles } from './useProfiles';

export function progressFor(p: ChildProfile) {
  return {
    stars: totalStars(p),
    starsIn: (s: Subject) => totalStars(p, s),
    currentLevel: (s: Subject) => currentLevel(p, s),
    overall: (s?: Subject) => overallProgress(p, s),
    isUnlocked: (k: LevelKey) => isLevelUnlocked(p, k),
    isPassed: (k: LevelKey) => isLevelPassed(p, k),
    levelProgress: (k: LevelKey) => levelProgress(p, k),
    isActivityComplete: (id: string) => isActivityComplete(p, id),
    isAssessmentOpen: (k: LevelKey) => isAssessmentOpen(p, k),
  };
}

export function useProgress() {
  const { active } = useProfiles();
  return useMemo(() => (active ? { profile: active, ...progressFor(active) } : null), [active]);
}
