import { Printer } from 'lucide-react';
import { TopBar } from '../components/navigation/TopBar';
import { BadgeCard } from '../components/rewards/BadgeCard';
import { Certificate } from '../components/rewards/Certificate';
import { Button } from '../components/common/Button';
import { ObjectIcon } from '../components/common/ObjectIcon';
import { achievements } from '../data/achievements';
import { levels, subjects } from '../data/levels';
import { useLanguage } from '../hooks/useLanguage';
import { useProgress } from '../hooks/useProgress';
import { isEmbedded } from '../services/cloudSync';

export default function RewardsPage() {
  const { t } = useLanguage();
  const progress = useProgress();
  if (!progress) return null;
  const { profile, stars } = progress;
  const earned = new Map(profile.badges.map((b) => [b.id, b.earnedAt]));
  const passed = levels.filter((l) => profile.assessments[l.key]?.passed);
  const message = t(`rewards.msg${(stars + profile.badges.length) % 4}`);

  return (
    <div className="min-h-dvh">
      <TopBar back="/learn" title={t('rewards.title')} />
      <main className="mx-auto max-w-4xl px-4 pb-12 pt-2 sm:px-6">
        <section className="no-print flex flex-col items-center gap-3 rounded-3xl bg-mustard-soft p-6 text-center sm:flex-row sm:text-left">
          <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white shadow-soft">
            <ObjectIcon kind="star" size={64} />
          </span>
          <div>
            <h1 className="text-3xl font-black">{t('rewards.starsCount', { n: stars })}</h1>
            <p className="mt-1 text-lg">{message}</p>
          </div>
        </section>

        <h2 className="no-print mb-3 mt-8 text-2xl font-black">{t('rewards.badges')}</h2>
        {[undefined, ...subjects.map((s) => s.id)].map((subject) => (
          <section key={subject ?? 'all'} className="no-print mb-6">
            <h3 className="mb-2 text-lg font-extrabold text-muted">{subject ? t(`subject.${subject}.name`) : t('rewards.general')}</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {achievements
                .filter((a) => a.subject === subject)
                .map((a) => (
                  <BadgeCard key={a.id} def={a} earnedAt={earned.get(a.id)} />
                ))}
            </ul>
          </section>
        ))}

        <div className="no-print mb-3 mt-8 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-black">{t('rewards.certificates')}</h2>
          {passed.length && !isEmbedded() ? (
            <Button variant="secondary" icon={<Printer className="h-5 w-5" />} onClick={() => window.print()}>
              {t('rewards.print')}
            </Button>
          ) : null}
        </div>
        {passed.length ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {passed.map((l) => (
              <Certificate key={l.key} level={l} name={profile.name} date={profile.assessments[l.key]?.passedAt ?? Date.now()} />
            ))}
          </div>
        ) : (
          <p className="rounded-3xl bg-white p-6 text-center text-muted shadow-soft">{t('rewards.noCertificates')}</p>
        )}
      </main>
    </div>
  );
}
