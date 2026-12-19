import type { AppData } from '../types';
import { store } from './storage';

/**
 * Optional backup of progress when the app runs as a claude.ai artifact.
 * There, browser storage inside the sandboxed frame can be cleared by the browser,
 * so the same data is mirrored to the viewer's private artifact database.
 * When the app runs on its own (installed PWA, any web host) this does nothing.
 */

interface Snap {
  exists: boolean;
  data(): unknown;
}
interface DocRef {
  get(): Promise<Snap>;
  set(value: unknown): Promise<void>;
}
interface Db {
  doc(path: string): DocRef;
}
interface UserCap {
  id(): Promise<string>;
}
type ClaudeHost = { use(name: string): Promise<unknown> };

const host = (): ClaudeHost | undefined => (window as unknown as { claude?: ClaudeHost }).claude;

export const isEmbedded = (): boolean => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

export function startCloudSync(): void {
  const claude = host();
  if (!claude) return;
  void (async () => {
    try {
      const [db, user] = (await Promise.all([claude.use('db'), claude.use('user')])) as [Db | null, UserCap | null];
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      const ref = db.doc(`data/users/${id}/appdata`);
      const snap = await ref.get();
      if (snap.exists) {
        const remote = snap.data() as { json?: string; savedAt?: number };
        const local = store.get();
        if (remote.json && (remote.savedAt ?? 0) > (local.savedAt ?? 0)) {
          store.replace(JSON.parse(remote.json) as AppData, { skipStamp: true });
        }
      }
      let timer: number | undefined;
      let lastJson = '';
      const push = () => {
        const data = store.get();
        const json = JSON.stringify(data);
        if (json === lastJson) return;
        lastJson = json;
        ref.set({ json, savedAt: data.savedAt ?? Date.now() }).catch(() => {
          lastJson = '';
        });
      };
      store.subscribe(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(push, 1500);
      });
      push();
    } catch {
      /* the app works fully without the backup */
    }
  })();
}
