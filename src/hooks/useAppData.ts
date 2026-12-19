import { useSyncExternalStore } from 'react';
import { store } from '../services/storage';
import type { AppData, Settings } from '../types';

export function useAppData(): AppData {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const data = useAppData();
  const update = (patch: Partial<Settings>) => store.set((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  return [data.settings, update];
}
