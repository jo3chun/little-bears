import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { TopBar } from '../components/navigation/TopBar';
import { ChildNav } from '../components/navigation/ChildNav';
import { LevelCard } from '../components/learning/LevelCard';
import { Button } from '../components/common/Button';
import { SubjectArt } from '../components/learning/SubjectArt';
import { MusicIcon } from '../components/music/MusicIcon';
import { getSubject, isSubject, levelsOf } from '../data/levels';
import { useLanguage } from '../hooks/useLanguage';
import { useProgress } from '../hooks/useProgress';

/** The five levels of one subject. */
export default function LearningPage() {
  const { subject } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const progress = useProgress();
  if (!progress) return null;
  if (!isSubject(subject)) return <Navigate to="/learn" replace />;
  const s = getSubject(subject);

  return (
    <div className="min-h-dvh">
      <TopBar back="/learn" title={t(`subject.${subject}.name`)} right={<ChildNav />} />
      <main className="mx-auto max-w-5xl px-4 pb-12 pt-2 sm:px-6">
        <div className="mb-6 flex items-center gap-4 rounded-3xl p-5" style={{ background: s.softColor }}>
          <span className="flex h-20 w-28 shrink-0 items-center justify-center rounded-2xl bg-white/70">
            <SubjectArt subject={subject} size={40} />
          </span>
          <div>
            <h1 className="text-3xl font-black">{t(`subject.${subject}.name`)}</h1>
            <p className="text-lg">{t('learn.subtitle')}</p>
          </div>
        </div>
        {subject === 'music' ? (
          <Link
            to="/studio"
            data-studio=""
            className="mb-6 flex items-center gap-4 rounded-3xl border-[3px] border-[#B9A3CF] bg-white p-5 shadow-soft transition hover:shadow-lift active:scale-[0.99]"
          >
            <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
              <MusicIcon id="piano" size={56} />
              <MusicIcon id="drum" size={56} />
            </span>
            <span>
              <span className="block text-2xl font-black">{t('studio.title')}</span>
              <span className="block text-lg text-muted">{t('studio.desc')}</span>
            </span>
          </Link>
        ) : null}
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {levelsOf(subject).map((l) => (
            <li key={l.key} className="flex">
              <div className="flex w-full flex-col [&>a]:flex-1">
                <LevelCard level={l} unlocked={progress.isUnlocked(l.key)} passed={progress.isPassed(l.key)} progress={progress.levelProgress(l.key)} />
              </div>
            </li>
          ))}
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
