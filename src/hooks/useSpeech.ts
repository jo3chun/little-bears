import { useCallback, useEffect, useState } from 'react';
import { packs } from '../i18n';
import { sounds } from '../services/sound';
import { useAppData } from './useAppData';
import { aiVoiceAvailable, aiVoiceKnownAvailable, speakAi, stopAiVoice } from '../services/aiVoice';

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

export const speechSupported = (): boolean => !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

let cachedVoices: SpeechSynthesisVoice[] = [];
function loadVoices(): SpeechSynthesisVoice[] {
  if (!synth) return [];
  const v = synth.getVoices();
  if (v.length) cachedVoices = v;
  return cachedVoices;
}

// Apple's joke and robot voices: never pick these on our own.
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;

function quality(v: SpeechSynthesisVoice, code: string): number {
  let q = 0;
  if (/premium/i.test(v.name)) q += 8;
  else if (/(enhanced|natural|neural)/i.test(v.name)) q += 6;
  if (/google/i.test(v.name)) q += 2;
  if (v.lang.toLowerCase().replace('_', '-') === code.toLowerCase()) q += 1;
  if (NOVELTY.test(v.name)) q -= 20;
  return q;
}

/** Voices for a language, best first (Premium and Enhanced voices sound most natural). */
export function voicesFor(code: string): SpeechSynthesisVoice[] {
  const prefix = code.slice(0, 2).toLowerCase();
  return loadVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    .sort((a, b) => quality(b, code) - quality(a, code) || a.name.localeCompare(b.name));
}

function bestVoice(code: string, preferred?: string): SpeechSynthesisVoice | undefined {
  const pool = voicesFor(code);
  return (preferred && pool.find((v) => v.name === preferred)) || pool[0];
}

/** Re-render when the device's voice list arrives or changes. */
export function useVoices(code: string): SpeechSynthesisVoice[] {
  const [, setN] = useState(0);
  useEffect(() => {
    if (!synth) return;
    const on = () => setN((n) => n + 1);
    synth.addEventListener?.('voiceschanged', on);
    return () => synth.removeEventListener?.('voiceschanged', on);
  }, []);
  return voicesFor(code);
}

export function useSpeech() {
  const { language, settings, profiles } = useAppData();
  const [speaking, setSpeaking] = useState(false);
  const supported = speechSupported();
  const canSpeak = supported && settings.speechEnabled && !settings.muted;

  useEffect(() => {
    if (!synth) return;
    loadVoices();
    const onChange = () => loadVoices();
    synth.addEventListener?.('voiceschanged', onChange);
    return () => synth.removeEventListener?.('voiceschanged', onChange);
  }, []);

  useEffect(() => {
    if (settings.aiVoice !== false) void aiVoiceAvailable();
  }, [settings.aiVoice]);

  const speakDevice = useCallback(
    (text: string) => {
      if (!synth || !canSpeak || !text) return;
      try {
        synth.cancel();
        const code = packs[language].speechCode;
        const u = new SpeechSynthesisUtterance(text.replace(/[«»“”]/g, ''));
        u.lang = code;
        const v = bestVoice(code, settings.voiceNames?.[language]);
        if (v) u.voice = v;
        u.rate = settings.speechRate;
        u.pitch = 1.05;
        u.volume = settings.volume;
        u.onstart = () => setSpeaking(true);
        u.onend = () => setSpeaking(false);
        u.onerror = () => setSpeaking(false);
        synth.speak(u);
      } catch {
        setSpeaking(false);
      }
    },
    [canSpeak, language, settings.speechRate, settings.volume, settings.voiceNames],
  );

  const speak = useCallback(
    (text: string) => {
      if (!text || !settings.speechEnabled || settings.muted) return;
      // Children's names never leave the iPad: sentences with a name use the device voice.
      const hasName = profiles.some((p) => p.name && text.includes(p.name));
      if (settings.aiVoice === false || hasName || !aiVoiceKnownAvailable()) {
        speakDevice(text);
        return;
      }
      synth?.cancel();
      const clean = text.replace(/[«»“”]/g, '').replace(/\s+/g, ' ').trim();
      speakAi(language, clean, { rate: settings.speechRate, volume: settings.volume, onStart: () => setSpeaking(true) })
        .then(() => setSpeaking(false))
        .catch(() => {
          setSpeaking(false);
          speakDevice(text); // offline or not set up: use the iPad's own voice
        });
    },
    [language, profiles, settings.aiVoice, settings.muted, settings.speechEnabled, settings.speechRate, settings.volume, speakDevice],
  );

  const cancel = useCallback(() => {
    synth?.cancel();
    stopAiVoice();
    setSpeaking(false);
  }, []);

  const play = useCallback(
    (name: 'correct' | 'tryAgain' | 'fanfare' | 'tap', step?: number) => {
      if (!settings.soundEnabled || settings.muted) return;
      try {
        if (name === 'tap') sounds.tap(settings.volume, step);
        else sounds[name](settings.volume);
      } catch {
        /* audio not available */
      }
    },
    [settings.muted, settings.soundEnabled, settings.volume],
  );

  return { speak, cancel, play, speaking, supported, canSpeak };
}
