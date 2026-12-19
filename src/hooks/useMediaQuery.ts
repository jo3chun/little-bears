import { useSyncExternalStore } from 'react';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Larger pictures on tablets and desktops (enough room), normal size on phones. */
export function useVisualScale(): number {
  const large = useMediaQuery('(min-width: 640px) and (min-height: 700px)');
  return large ? 1.35 : 1;
}

export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
