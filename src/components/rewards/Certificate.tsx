import type { LevelDef } from '../../types';
import { levelPrefix } from '../../data/levels';
import { Logo } from '../common/Logo';
import { ObjectIcon } from '../common/ObjectIcon';
import { useLanguage } from '../../hooks/useLanguage';

export function Certificate({ level, name, date }: { level: LevelDef; name: string; date: number }) {
  const { t, lang } = useLanguage();
  const locale = lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-CH' : 'fr-CH';
  return (
    <article
      className="certificate relative overflow-hidden rounded-3xl border-[6px] bg-white p-6 text-center shadow-soft sm:p-8"
      style={{ borderColor: level.color }}
    >
      <div className="absolute inset-2 rounded-2xl border-2 border-dashed" style={{ borderColor: level.color }} aria-hidden="true" />
      <div className="relative flex flex-col items-center gap-2">
        <Logo size={56} />
        <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-muted">{t('rewards.certTitle')}</p>
        <h3 className="text-3xl font-black">{name}</h3>
        <p className="text-lg">{t('rewards.certText', { name, n: level.id })}</p>
        <p className="text-base font-bold text-muted">{t(`subject.${level.subject}.name`)}</p>
        <p className="text-xl font-extrabold">{t(`${levelPrefix(level.subject, level.id)}.name`)}</p>
        <div className="my-1 flex gap-1" aria-hidden="true">
          <ObjectIcon kind="star" size={30} />
          {level.subject === 'numbers' ? <ObjectIcon kind={level.icon} size={30} /> : <span className="emoji text-2xl">{level.art}</span>}
          <ObjectIcon kind="star" size={30} />
        </div>
        <p className="text-sm text-muted">{t('rewards.certDate', { date: new Date(date).toLocaleDateString(locale, { dateStyle: 'long' }) })}</p>
        <p className="text-xs text-muted">{t('app.name')}</p>
      </div>
    </article>
  );
}
