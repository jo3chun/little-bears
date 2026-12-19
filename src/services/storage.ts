import type { AppData, ChildProfile, LevelKey, Settings } from '../types';
import { detectLanguage } from '../i18n';

const KEY = 'little-number-adventures:v1';

export const defaultSettings: Settings = {
  muted: false,
  speechEnabled: true,
  soundEnabled: true,
  volume: 0.8,
  speechRate: 0.9,
  autoSpeak: true,
  masteryThreshold: 0.8,
  questionsPerActivity: 6,
};

export function defaultData(): AppData {
  return {
    version: 1,
    language: detectLanguage(),
    settings: { ...defaultSettings },
    profiles: [],
    activeProfileId: null,
  };
}

/** Older saves keyed levels by number only (numbers was the only subject). */
function migrateKeys<T>(rec: Record<string, T> | undefined): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [k, v] of Object.entries(rec ?? {})) out[/^[1-5]$/.test(k) ? `numbers-${k}` : k] = v;
  return out;
}

function migrateProfile(p: Partial<ChildProfile>): ChildProfile {
  const merged = {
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
    ...p,
  } as ChildProfile;
  return {
    ...merged,
    assessments: migrateKeys(merged.assessments),
    levelStats: migrateKeys(merged.levelStats),
    unlockedLevels: (merged.unlockedLevels as (LevelKey | number)[]).map((l) => (typeof l === 'number' ? (`numbers-${l}` as LevelKey) : l)),
    history: merged.history.map((h) => ({ ...h, subject: h.subject ?? 'numbers' })),
  };
}

function sanitise(raw: unknown): AppData {
  const base = defaultData();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<AppData>;
  const language = r.language === 'de' || r.language === 'fr' || r.language === 'en' ? r.language : base.language;
  const profiles: Partial<ChildProfile>[] = Array.isArray(r.profiles) ? r.profiles : [];
  return {
    version: 1,
    language,
    settings: { ...defaultSettings, ...(r.settings ?? {}) },
    profiles: profiles.map(migrateProfile),
    savedAt: typeof r.savedAt === 'number' ? r.savedAt : 0,
    activeProfileId:
      typeof r.activeProfileId === 'string' && profiles.some((p) => p.id === r.activeProfileId)
        ? r.activeProfileId
        : null,
  };
}

let storageOk = true;

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitise(JSON.parse(raw)) : defaultData();
  } catch {
    storageOk = false;
    return defaultData();
  }
}

export function saveData(data: AppData): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    storageOk = true;
  } catch {
    storageOk = false;
  }
  return storageOk;
}

export function isStorageOk(): boolean {
  return storageOk;
}

export function clearData(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/* ---------- A tiny external store so every hook sees the same data ---------- */

type Listener = () => void;
let state: AppData | null = null;
const listeners = new Set<Listener>();

export const store = {
  get(): AppData {
    if (!state) state = loadData();
    return state;
  },
  set(updater: (prev: AppData) => AppData): void {
    const next = { ...updater(store.get()), savedAt: Date.now() };
    state = next;
    saveData(next);
    listeners.forEach((l) => l());
  },
  replace(next: AppData, opts: { skipStamp?: boolean } = {}): void {
    next = sanitise(opts.skipStamp ? next : { ...next, savedAt: Date.now() });
    state = next;
    saveData(next);
    listeners.forEach((l) => l());
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

// Keep several open tabs in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = loadData();
      listeners.forEach((l) => l());
    }
  });
}
