import { useCallback, useEffect } from 'react';
import { useSettings } from './useAppData';
import { useProfiles } from './useProfiles';
import { type Cue, type NoteEvent, type SoundId, playCue, playNote, stopCue } from '../services/music';
import { stopAiVoice } from '../services/aiVoice';
import { markHeard } from '../services/progressService';

/** Music playback that respects the sound settings, quiets the voice, and notes what was heard. */
export function useMusic() {
  const [settings, update] = useSettings();
  const { active } = useProfiles();
  const enabled = settings.soundEnabled && !settings.muted;
  const volume = settings.volume;
  const profileId = active?.id;

  const hush = () => {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* no speech */
    }
    stopAiVoice();
  };

  const cue = useCallback(
    (c: Cue, onEvent?: (index: number, e: NoteEvent) => void) => {
      if (!enabled) return null;
      hush();
      if (profileId) markHeard(profileId, Array.from(new Set(c.events.map((e) => e.s))));
      return playCue(c, volume, onEvent);
    },
    [enabled, profileId, volume],
  );

  const note = useCallback(
    (s: SoundId, n = 0, dur = 0.5, v = 0.85) => {
      if (!enabled) return;
      if (profileId) markHeard(profileId, [s]);
      playNote(s, n, volume, dur, v);
    },
    [enabled, profileId, volume],
  );

  const turnOn = useCallback(() => update({ muted: false, soundEnabled: true }), [update]);

  return { enabled, cue, note, stop: stopCue, turnOn };
}

/** Stop any music when a screen closes. */
export function useStopMusicOnLeave() {
  useEffect(() => () => stopCue(), []);
}
