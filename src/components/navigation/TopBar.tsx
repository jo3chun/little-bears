import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from '../common/Button';
import { LanguageSelector } from './LanguageSelector';
import { SoundToggle } from './SoundToggle';
import { useLanguage } from '../../hooks/useLanguage';

interface Props {
  back?: string | (() => void);
  title?: ReactNode;
  right?: ReactNode;
  showLanguage?: boolean;
  showSound?: boolean;
}

export function TopBar({ back, title, right, showLanguage = true, showSound = true }: Props) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  return (
    <header className="safe-top no-print sticky top-0 z-20 bg-cream/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2.5 sm:px-5">
        {back ? (
          <IconButton label={t('nav.back')} onClick={() => (typeof back === 'string' ? navigate(back) : back())}>
            <ArrowLeft className="h-6 w-6" />
          </IconButton>
        ) : null}
        <div className="min-w-0 flex-1 truncate text-lg font-extrabold sm:text-xl">{title}</div>
        {right}
        {showSound ? <SoundToggle /> : null}
        {showLanguage ? <LanguageSelector /> : null}
      </div>
    </header>
  );
}
