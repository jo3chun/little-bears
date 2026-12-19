import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { TopBar } from '../components/navigation/TopBar';
import { ChildNav } from '../components/navigation/ChildNav';
import { Avatar } from '../components/common/AvatarPicker';
import { Bear } from '../components/common/Bear';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { SubjectArt } from '../components/learning/SubjectArt';
import { subjects } from '../data/levels';
import { useLanguage } from '../hooks/useLanguage';
import { useProgress } from '../hooks/useProgress';

/** The Little Bears hub: one card per learning world. */
export default function SubjectsPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const progress = useProgress();
  if (!progress) return null;
  const { profile } = progress;

  return (
    <div className="min-h-dvh">
      <TopBar back="/profiles" title={t('app.name')} right={<ChildNav />} />
      <main className="mx-auto max-w-5xl px-4 pb-12 pt-2 sm:px-6">
        <div className="mb-6 flex items-center gap-4">
          <Avatar kind={profile.avatar} size={64} />
          <div className="flex-1">
            <h1 className="text-3xl font-black">{t('learn.hello', { name: profile.name })}</h1>
            <p className="text-lg text-muted">{t('subjects.subtitle')}</p>
          </div>
          <Bear size={72} wave className="hidden shrink-0 sm:block" />
        </div>
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {subjects.map((s) => {
            const frac = progress.overall(s.id);
            const level = progress.currentLevel(s.id);
            const name = t(`subject.${s.id}.name`);
            return (
              <li key={s.id} className="flex">
                <Link
                  to={`/learn/${s.id}`}
                  aria-label={t('subjects.open', { name })}
                  className="flex w-full flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition hover:shadow-lift active:scale-[0.99]"
                >
                  <div className="flex h-32 items-center justify-center" style={{ background: s.softColor }}>
                    <SubjectArt subject={s.id} size={58} />
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <h2 className="text-2xl font-black leading-tight">{name}</h2>
                    <p className="text-muted">{t(`subject.${s.id}.desc`)}</p>
                    <div className="mt-auto pt-3">
                      <ProgressBar value={frac} color={s.color} label={t('subjects.progress', { pct: Math.round(frac * 100) })} />
                      <p className="mt-1.5 flex justify-between text-sm font-semibold text-muted">
                        <span>{t('level.label', { n: level })}</span>
                        <span>{t('profiles.stars', { n: progress.starsIn(s.id) })}</span>
                      </p>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 flex justify-center sm:hidden">
          <Button variant="ghost" icon={<Lock className="h-5 w-5" />} onClick={() => navigate('/parent')}>
            {t('nav.parents')}
          </Button>
        </div>
      </main>
    </div>
  );
}
