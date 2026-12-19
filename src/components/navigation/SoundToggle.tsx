import { Volume2, VolumeX } from 'lucide-react';
import { IconButton } from '../common/Button';
import { useLanguage } from '../../hooks/useLanguage';
import { useSettings } from '../../hooks/useAppData';

export function SoundToggle() {
  const { t } = useLanguage();
  const [settings, update] = useSettings();
  const muted = settings.muted;
  return (
    <IconButton
      label={muted ? t('nav.soundOff') : t('nav.soundOn')}
      aria-pressed={muted}
      onClick={() => {
        if (!muted) window.speechSynthesis?.cancel();
        update({ muted: !muted });
      }}
    >
      {muted ? <VolumeX className="h-6 w-6 text-muted" /> : <Volume2 className="h-6 w-6" />}
    </IconButton>
  );
}
