import type {
  ActivityDef,
  AnswerStat,
  AppData,
  ChildProfile,
  EarnedBadge,
  Exercise,
  LevelId,
  LevelKey,
  MusicProgress,
  Song,
  ObjectKind,
  SessionRecord,
  Subject,
} from '../types';
import { ASSESSMENT_ID, allActivities, getActivity, getLevel, levelIds, levelKey, levels, levelsOf, subjectIds } from '../data/levels';
import { store } from './storage';
import { starsFor } from './learningEngine';
import { uid } from './random';

/* ---------------- Pure selectors ---------------- */

export function emptyProfile(name: string, avatar: ObjectKind): ChildProfile {
  return {
    id: uid(),
    name: name.trim().slice(0, 24),
    avatar,
    createdAt: Date.now(),
    activities: {},
    assessments: {},
    levelStats: {},
    numberStats: {},
    letterStats: {},
    activityStats: {},
    badges: [],
    history: [],
    timeByDay: {},
    unlockedLevels: [],
  };
}

const parseKey = (key: LevelKey): { subject: Subject; id: LevelId } => {
  const [subject, n] = key.split('-');
  return { subject: subject as Subject, id: Number(n) as LevelId };
};

export const isLevelPassed = (p: ChildProfile, key: LevelKey): boolean => !!p.assessments[key]?.passed;

export function isLevelUnlocked(p: ChildProfile, key: LevelKey): boolean {
  const { subject, id } = parseKey(key);
  if (id === 1) return true;
  if (p.unlockedLevels.includes(key)) return true;
  return isLevelPassed(p, levelKey(subject, (id - 1) as LevelId));
}

export function isActivityComplete(p: ChildProfile, activityId: string): boolean {
  return !!p.activities[activityId]?.completed;
}

export function levelProgress(p: ChildProfile, key: LevelKey): { done: number; total: number; fraction: number } {
  const { subject, id } = parseKey(key);
  const def = getLevel(subject, id)!;
  const total = def.activities.length + 1; // + final assessment
  const done = def.activities.filter((a) => isActivityComplete(p, a.id)).length + (isLevelPassed(p, key) ? 1 : 0);
  return { done, total, fraction: done / total };
}

export function isAssessmentOpen(p: ChildProfile, key: LevelKey): boolean {
  const { subject, id } = parseKey(key);
  const def = getLevel(subject, id)!;
  return def.activities.every((a) => isActivityComplete(p, a.id));
}

export function totalStars(p: ChildProfile, subject?: Subject): number {
  const fromActivities = Object.entries(p.activities)
    .filter(([id]) => !subject || getActivity(id)?.subject === subject)
    .reduce((s, [, a]) => s + (a.bestStars || 0), 0);
  const fromAssessments = Object.entries(p.assessments)
    .filter(([k]) => !subject || k.startsWith(`${subject}-`))
    .reduce((s, [, a]) => s + (a?.passed ? 3 : 0), 0);
  return fromActivities + fromAssessments;
}

/** The level the child is working on in a subject: the first unlocked level that is not finished yet. */
export function currentLevel(p: ChildProfile, subject: Subject = 'numbers'): LevelId {
  for (const id of levelIds) {
    const key = levelKey(subject, id);
    if (isLevelUnlocked(p, key) && !isLevelPassed(p, key)) return id;
  }
  return 5;
}

export function overallProgress(p: ChildProfile, subject?: Subject): number {
  const lv = subject ? levelsOf(subject) : levels;
  const acts = lv.flatMap((l) => l.activities);
  const total = acts.length + lv.length;
  const done = acts.filter((a) => isActivityComplete(p, a.id)).length + lv.filter((l) => isLevelPassed(p, l.key)).length;
  return done / total;
}

export const accuracy = (s?: AnswerStat): number | null => {
  if (!s) return null;
  const t = s.correct + s.incorrect;
  return t === 0 ? null : s.correct / t;
};

/** Letters answered or traced correctly less than 70% of the time (at least 3 tries). */
export function letterStruggles(p: ChildProfile): { l: string; acc: number; tries: number }[] {
  return Object.entries(p.letterStats ?? {})
    .map(([l, s]) => ({ l, acc: accuracy(s) ?? 1, tries: s.correct + s.incorrect }))
    .filter((x) => x.tries >= 3 && x.acc < 0.7)
    .sort((a, b) => a.acc - b.acc || a.l.localeCompare(b.l));
}

export function struggles(p: ChildProfile): { n: number; acc: number; tries: number }[] {
  return Object.entries(p.numberStats)
    .map(([n, s]) => ({ n: Number(n), acc: accuracy(s) ?? 1, tries: s.correct + s.incorrect }))
    .filter((x) => x.tries >= 3 && x.acc < 0.7)
    .sort((a, b) => a.acc - b.acc || a.n - b.n);
}

/** Activities worth repeating: unlocked, with the lowest first-try accuracy or not finished yet. */
export function suggestions(p: ChildProfile, subject?: Subject): ActivityDef[] {
  const candidates = allActivities.filter(
    (a) => (!subject || a.subject === subject) && !a.practiceOnly && isLevelUnlocked(p, levelKey(a.subject, a.level)),
  );
  const scored = candidates
    .map((a) => {
      const acc = accuracy(p.activityStats[a.id]);
      const done = isActivityComplete(p, a.id);
      // lower is more urgent
      const score = acc === null ? (done ? 2 : 1.5) : acc + (done ? 0.3 : 0);
      return { a, score, played: acc !== null };
    })
    .filter((x) => x.played || !isActivityComplete(p, x.a.id))
    .sort((x, y) => x.score - y.score);
  // Prefer activities that practise numbers the child struggles with
  const hard = struggles(p).map((s) => s.n);
  if (hard.length && subject === 'numbers') {
    scored.sort((x, y) => {
      const hx = hard.some((n) => n >= x.a.config.min && n <= x.a.config.max) ? -0.2 : 0;
      const hy = hard.some((n) => n >= y.a.config.min && n <= y.a.config.max) ? -0.2 : 0;
      return x.score + hx - (y.score + hy);
    });
  }
  return scored.slice(0, 3).map((x) => x.a);
}

export const dayKey = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function minutesByDay(p: ChildProfile, days = 7): { key: string; date: Date; minutes: number }[] {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    out.push({ key, date: d, minutes: Math.round((p.timeByDay[key] ?? 0) / 60000) });
  }
  return out;
}

export const totalMinutes = (p: ChildProfile): number =>
  Math.round(Object.values(p.timeByDay).reduce((s, v) => s + v, 0) / 60000);

/* ---------------- Mutations ---------------- */

function updateProfile(id: string, fn: (p: ChildProfile) => ChildProfile): void {
  store.set((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === id ? fn(p) : p)) }));
}

export function createProfile(name: string, avatar: ObjectKind): ChildProfile {
  const profile = emptyProfile(name, avatar);
  store.set((d) => ({ ...d, profiles: [...d.profiles, profile], activeProfileId: profile.id }));
  return profile;
}

export function editProfile(id: string, name: string, avatar: ObjectKind): void {
  updateProfile(id, (p) => ({ ...p, name: name.trim().slice(0, 24), avatar }));
}

export function deleteProfile(id: string): void {
  store.set((d) => ({
    ...d,
    profiles: d.profiles.filter((p) => p.id !== id),
    activeProfileId: d.activeProfileId === id ? null : d.activeProfileId,
  }));
}

export function setActiveProfile(id: string | null): void {
  store.set((d) => ({ ...d, activeProfileId: id }));
}

export function resetProgress(id: string): void {
  updateProfile(id, (p) => ({ ...emptyProfile(p.name, p.avatar), id: p.id, createdAt: p.createdAt }));
}

export function setLevelUnlocked(id: string, level: LevelKey, unlocked: boolean): void {
  updateProfile(id, (p) => ({
    ...p,
    unlockedLevels: unlocked
      ? Array.from(new Set([...p.unlockedLevels, level])).sort()
      : p.unlockedLevels.filter((l) => l !== level),
  }));
}

const bump = (s: AnswerStat | undefined, correct: boolean): AnswerStat => ({
  correct: (s?.correct ?? 0) + (correct ? 1 : 0),
  incorrect: (s?.incorrect ?? 0) + (correct ? 0 : 1),
});

/** Record the first attempt at a scored question. */
export function recordAnswer(profileId: string, ex: Exercise, correct: boolean): void {
  if (!ex.scored) return;
  const activityKey = ex.sourceActivityId ?? ex.activityId;
  const key = levelKey(ex.subject, ex.level);
  updateProfile(profileId, (p) => ({
    ...p,
    levelStats: { ...p.levelStats, [key]: bump(p.levelStats[key], correct) },
    letterStats: ex.focusLetter
      ? { ...p.letterStats, [ex.focusLetter]: bump(p.letterStats?.[ex.focusLetter], correct) }
      : p.letterStats,
    activityStats: { ...p.activityStats, [activityKey]: bump(p.activityStats[activityKey], correct) },
    numberStats:
      ex.focusNumber > 0
        ? { ...p.numberStats, [ex.focusNumber]: bump(p.numberStats[ex.focusNumber], correct) }
        : p.numberStats,
  }));
}

/** Add active learning time (already capped by the caller). */
export function addTime(profileId: string, ms: number): void {
  if (ms <= 0) return;
  const key = dayKey();
  updateProfile(profileId, (p) => ({ ...p, timeByDay: { ...p.timeByDay, [key]: (p.timeByDay[key] ?? 0) + ms } }));
}

export interface SessionResult {
  accuracy: number;
  stars: number;
  completed: boolean;
  newBadges: string[];
  levelPassed: boolean;
  scored: number;
  correctFirstTry: number;
}

function earnedBadges(p: ChildProfile, perfect: boolean): string[] {
  const has = new Set(p.badges.map((b) => b.id));
  const out: string[] = [];
  const stars = totalStars(p);
  const add = (id: string, cond: boolean) => {
    if (cond && !has.has(id)) out.push(id);
  };
  add('first-star', stars >= 1);
  add('perfect-round', perfect);
  add('ten-stars', stars >= 10);
  add('fifty-stars', stars >= 50);
  add('hundred-stars', stars >= 100);
  for (const l of levels) add(l.badgeId, isLevelPassed(p, l.key));
  add('little-genius', levelsOf('numbers').every((l) => isLevelPassed(p, l.key)));
  add('bookworm', levelsOf('reading').every((l) => isLevelPassed(p, l.key)));
  add('pencil-pro', levelsOf('writing').every((l) => isLevelPassed(p, l.key)));
  add('music-maestro', levelsOf('music').every((l) => isLevelPassed(p, l.key)));
  add('little-learner', levels.every((l) => isLevelPassed(p, l.key)));
  add('all-rounder', subjectIds.every((s) => levelsOf(s).some((l) => l.activities.some((a) => isActivityComplete(p, a.id)))));
  return out;
}

export function finishSession(
  profileId: string,
  info: { subject: Subject; level: LevelId; activityId: string; startedAt: number; scored: number; correctFirstTry: number; practiceOnly: boolean },
  threshold: number,
): SessionResult {
  const acc = info.scored === 0 ? 1 : info.correctFirstTry / info.scored;
  const isAssessment = info.activityId === ASSESSMENT_ID;
  const completed = info.practiceOnly || acc >= threshold;
  const stars = info.practiceOnly ? 1 : isAssessment ? (completed ? 3 : 0) : starsFor(acc, threshold);
  let result: SessionResult = { accuracy: acc, stars, completed, newBadges: [], levelPassed: false, scored: info.scored, correctFirstTry: info.correctFirstTry };

  updateProfile(profileId, (p) => {
    const next: ChildProfile = { ...p };
    const key = levelKey(info.subject, info.level);
    if (isAssessment) {
      const prev = p.assessments[key];
      next.assessments = {
        ...p.assessments,
        [key]: {
          passed: (prev?.passed ?? false) || completed,
          bestScore: Math.max(prev?.bestScore ?? 0, acc),
          attempts: (prev?.attempts ?? 0) + 1,
          passedAt: prev?.passedAt ?? (completed ? Date.now() : undefined),
        },
      };
    } else {
      const prev = p.activities[info.activityId];
      next.activities = {
        ...p.activities,
        [info.activityId]: {
          completed: (prev?.completed ?? false) || completed,
          bestStars: Math.max(prev?.bestStars ?? 0, stars),
          bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, acc),
          attempts: (prev?.attempts ?? 0) + 1,
          lastPlayed: Date.now(),
        },
      };
    }
    const record: SessionRecord = {
      id: uid(),
      subject: info.subject,
      level: info.level,
      activityId: info.activityId,
      startedAt: info.startedAt,
      durationMs: Date.now() - info.startedAt,
      scored: info.scored,
      correctFirstTry: info.correctFirstTry,
      accuracy: acc,
      stars,
      completed,
    };
    next.history = [record, ...p.history].slice(0, 300);
    const perfect = !isAssessment && !info.practiceOnly && info.scored >= 4 && acc === 1;
    const fresh = earnedBadges(next, perfect);
    const now = Date.now();
    next.badges = [...p.badges, ...fresh.map<EarnedBadge>((id) => ({ id, earnedAt: now }))];
    result = { ...result, newBadges: fresh, levelPassed: isAssessment && completed };
    return next;
  });
  return result;
}

export function activityTitleKey(activityId: string): string {
  return activityId === ASSESSMENT_ID ? 'activity.assessment.title' : `activity.${activityId}.title`;
}

export function exportData(data: AppData): string {
  return JSON.stringify({ app: 'little-bears', exportedAt: new Date().toISOString(), ...data }, null, 2);
}

export { getActivity };

/* ---------------- music ---------------- */

const musicOf = (p: ChildProfile): MusicProgress => p.music ?? { heard: [], songs: [] };

/** Remember which instruments and sounds a child has listened to (for the parent overview). */
export function markHeard(profileId: string, ids: string[]): void {
  const p = store.get().profiles.find((x) => x.id === profileId);
  if (!p) return;
  const m = musicOf(p);
  const fresh = ids.filter((id) => !m.heard.includes(id));
  if (!fresh.length) return;
  updateProfile(profileId, (q) => {
    const mm = musicOf(q);
    return { ...q, music: { ...mm, heard: Array.from(new Set([...mm.heard, ...fresh])) } };
  });
}

export const MAX_SONGS = 30;

export function saveSong(profileId: string, song: Omit<Song, 'id' | 'createdAt'>): Song {
  const full: Song = { ...song, id: uid(), createdAt: Date.now() };
  updateProfile(profileId, (p) => {
    const m = musicOf(p);
    return { ...p, music: { ...m, songs: [full, ...m.songs].slice(0, MAX_SONGS) } };
  });
  return full;
}

export function deleteSong(profileId: string, songId: string): void {
  updateProfile(profileId, (p) => {
    const m = musicOf(p);
    return { ...p, music: { ...m, songs: m.songs.filter((s) => s.id !== songId) } };
  });
}
