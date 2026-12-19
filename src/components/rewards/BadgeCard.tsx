import { Lock } from 'lucide-react';
import type { AchievementDef } from '../../types';
import { ObjectIcon } from '../common/ObjectIcon';
import { useLanguage } from '../../hooks/useLanguage';

export function BadgeCard({ def, earnedAt }: { def: AchievementDef; earnedAt?: number }) {
  const { t, lang } = useLanguage();
  const earned = earnedAt !== undefined;
  return (
    <li className={`flex flex-col items-center gap-2 rounded-3xl bg-white p-4 text-center shadow-soft ${earned ? '' : 'opacity-60'}`}>
      <span
        className={`relative flex h-20 w-20 items-center justify-center rounded-full ${earned ? '' : 'grayscale'}`}
        style={{ background: earned ? def.color : '#EDE8DC' }}
      >
        {def.emoji ? <span className="emoji text-5xl">{def.emoji}</span> : <ObjectIcon kind={def.icon} size={50} />}
        {!earned ? (
          <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-soft">
            <Lock className="h-4 w-4 text-muted" aria-hidden="true" />
          </span>
        ) : null}
      </span>
      <span className="font-extrabold leading-tight">{t(`badge.${def.id}.name`)}</span>
      <span className="text-sm text-muted">{t(`badge.${def.id}.desc`)}</span>
      <span className="text-xs font-bold text-muted">
        {earned ? `${t('rewards.earned')} · ${new Date(earnedAt).toLocaleDateString(lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-CH' : 'fr-CH')}` : t('rewards.locked')}
      </span>
    </li>
  );
}
