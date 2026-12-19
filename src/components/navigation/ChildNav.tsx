import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from '../common/Button';
import { ObjectIcon } from '../common/ObjectIcon';
import { useLanguage } from '../../hooks/useLanguage';
import { useProgress } from '../../hooks/useProgress';

/** Rewards (with star count) and parent area buttons for the child screens. */
export function ChildNav() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const progress = useProgress();
  return (
    <>
      <button
        type="button"
        onClick={() => navigate('/rewards')}
        aria-label={`${t('nav.rewards')}: ${t('rewards.starsCount', { n: progress?.stars ?? 0 })}`}
        className="inline-flex h-11 shrink-0 items-center gap-1 rounded-2xl border-2 border-line bg-white px-2.5 font-extrabold shadow-soft hover:border-sage sm:h-12 sm:gap-1.5 sm:px-3"
      >
        <ObjectIcon kind="star" size={26} />
        <span>{progress?.stars ?? 0}</span>
      </button>
      <span className="hidden sm:contents">
        <IconButton label={t('nav.parents')} onClick={() => navigate('/parent')}>
          <Lock className="h-5 w-5" />
        </IconButton>
      </span>
    </>
  );
}
