/**
 * Little Bears: natural AI voice through Fish Audio.
 *
 * GET /api/tts?lang=en&text=Hello  ->  audio/mpeg
 *
 * The Fish Audio key stays on the server (Vercel env FISH_API_KEY). Answers are cached by the
 * CDN and on the iPad, so each sentence is paid for only once. Only short app sentences in
 * English, German or French are accepted, and only from the app's own pages.
 */

const VOICES: Record<string, string | undefined> = {
  en: process.env.FISH_VOICE_EN || '933563129e564b19a115bedd57b7406a', // "Sarah": soft, gentle narration
  de: process.env.FISH_VOICE_DE || '88b18e0d81474a0ca08e2ea6f9df5ff4', // "Christa": bright, friendly, educational
  fr: process.env.FISH_VOICE_FR || 'a288bdc744da4ad194921adad6863175', // "Clémence": soft, clear, gentle
};

const MAX_CHARS = 320;

function allowedOrigin(request: Request): boolean {
  const own = new URL(request.url).host;
  const from = request.headers.get('origin') || request.headers.get('referer');
  if (!from) return true; // the browser's <audio> element may send neither
  try {
    return new URL(from).host === own;
  } catch {
    return false;
  }
}

export async function GET(request: Request): Promise<Response> {
  const key = process.env.FISH_API_KEY;
  if (!key) return new Response('AI voice is not set up', { status: 503 });
  if (!allowedOrigin(request)) return new Response('Forbidden', { status: 403 });

  const url = new URL(request.url);
  const lang = url.searchParams.get('lang') ?? '';
  const text = (url.searchParams.get('text') ?? '').trim();
  const voice = VOICES[lang];
  if (!voice || !text || text.length > MAX_CHARS) return new Response('Bad request', { status: 400 });

  const upstream = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      model: process.env.FISH_MODEL || 's3-pro',
    },
    body: JSON.stringify({ text, reference_id: voice, format: 'mp3', mp3_bitrate: 64, normalize: true, latency: 'normal' }),
  });
  if (!upstream.ok || !upstream.body) return new Response('Voice service error', { status: 502 });

  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      // the same sentence always sounds the same: keep it for a year
      'Cache-Control': 'public, max-age=31536000, immutable',
      'CDN-Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

/** Lets the app check whether the AI voice is switched on, without spending anything. */
export function HEAD(): Response {
  return new Response(null, { status: process.env.FISH_API_KEY ? 204 : 503 });
}
