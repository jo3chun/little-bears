/**
 * Natural AI voice (Fish Audio through the app's own /api/tts). Each sentence is fetched once,
 * then kept on the device (Cache Storage), so repeated sentences cost nothing and work offline.
 * Whenever the AI voice is not available (no connection, not set up, inside the Claude preview),
 * the caller falls back to the device's own voice.
 */
import type { Lang } from '../types';

const CACHE = 'little-bears-voice-v1';
const ENDPOINT = './api/tts';
let available: boolean | null = null;
let checking: Promise<boolean> | null = null;
let current: HTMLAudioElement | null = null;
let currentUrl: string | null = null;
const memory = new Map<string, Blob>();

/** Is the AI voice switched on for this site? Checked once per visit, free of charge. */
export function aiVoiceAvailable(): Promise<boolean> {
  if (available !== null) return Promise.resolve(available);
  if (typeof fetch === 'undefined' || /claude/.test(location.hostname)) return Promise.resolve((available = false));
  checking ??= fetch(ENDPOINT, { method: 'HEAD' })
    .then((r) => (available = r.status === 204))
    .catch(() => (available = false));
  return checking;
}

export function aiVoiceKnownAvailable(): boolean {
  return available === true;
}

async function audioFor(lang: Lang, text: string): Promise<Blob> {
  const url = `${ENDPOINT}?lang=${lang}&text=${encodeURIComponent(text)}`;
  const hit = memory.get(url);
  if (hit) return hit;
  const store = typeof caches !== 'undefined' ? await caches.open(CACHE).catch(() => null) : null;
  let res = store ? await store.match(url) : undefined;
  if (!res) {
    const fresh = await fetch(url);
    if (!fresh.ok) throw new Error(`voice ${fresh.status}`);
    if (store) await store.put(url, fresh.clone()).catch(() => undefined);
    res = fresh;
  }
  const blob = await res.blob();
  memory.set(url, blob);
  return blob;
}

export function stopAiVoice(): void {
  if (current) {
    current.pause();
    current = null;
  }
  if (currentUrl) {
    URL.revokeObjectURL(currentUrl);
    currentUrl = null;
  }
}

/** Plays the sentence. Resolves when it ends; rejects if the AI voice could not play it. */
export async function speakAi(
  lang: Lang,
  text: string,
  opts: { rate: number; volume: number; onStart?: () => void },
): Promise<void> {
  stopAiVoice();
  const blob = await audioFor(lang, text);
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  current = audio;
  currentUrl = url;
  audio.volume = Math.max(0, Math.min(1, opts.volume));
  audio.playbackRate = Math.max(0.7, Math.min(1.2, opts.rate / 0.9));
  // keep the pitch natural when slowed down
  (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
  await new Promise<void>((resolve, reject) => {
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error('playback'));
    audio.onplay = () => opts.onStart?.();
    audio.play().catch(reject);
  });
  if (current === audio) stopAiVoice();
}
