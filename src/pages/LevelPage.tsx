import { Navigate, useParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { TopBar } from '../components/navigation/TopBar';
import { ChildNav } from '../components/navigation/ChildNav';
import { ActivityCard } from '../components/learning/ActivityCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { ASSESSMENT_ID, getLevel, isLevelId, isSubject, levelPrefix } from '../data/levels';
import { useLanguage } from '../hooks/useLanguage';
import { useProgress } from '../hooks/useProgress';
import { useAppData } from '../hooks/useAppData';

export default function LevelPage() {
  const { subject, levelId } = useParams();
  const { t } = useLanguage();
  const progress = useProgress();
  const { settings } = useAppData();
  const id = Number(levelId);
  const level = isSubject(subject) && isLevelId(id) ? getLevel(subject, id) : undefined;
  if (!progress) return null;
  if (!level) return <Navigate to="/learn" replace />;
  const { profile } = progress;
  const prefix = levelPrefix(level.subject, level.id);
  const unlocked = progress.isUnlocked(level.key);
  const lp = progress.levelProgress(level.key);
  const assessment = profile.assessments[level.key];
  const assessmentOpen = progress.isAssessmentOpen(level.key);
  const base = `/play/${level.subject}/${level.id}`;
  const pct = Math.round(settings.masteryThreshold * 100);

  return (
    <div className="min-h-dvh">
      <TopBar back={`/learn/${level.subject}`} title={t('level.label', { n: level.id })} right={<ChildNav />} />
      <main className="mx-auto max-w-3xl px-4 pb-12 pt-2 sm:px-6">
        <section className="mb-6 rounded-3xl p-6" style={{ background: level.softColor }}>
          <h1 className="text-3xl font-black">{t(`${prefix}.name`)}</h1>
          <p className="mt-1 text-lg">{t(`${prefix}.objective`)}</p>
          {unlocked ? (
            <div className="mt-4">
              <ProgressBar value={lp.fraction} color={level.color} label={t('learn.progress', { done: lp.done, total: lp.total })} height={12} />
              <p className="mt-1.5 text-sm font-semibold text-muted">{t('learn.progress', { done: lp.done, total: lp.total })}</p>
            </div>
          ) : null}
        </section>

        {!unlocked ? (
          <section className="flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-soft">
            <Lock className="h-10 w-10 text-muted" aria-hidden="true" />
            <h2 className="text-2xl font-black">{t('level.lockedTitle')}</h2>
            <p className="max-w-md text-muted">{t('level.lockedBody')}</p>
          </section>
        ) : (
          <>
            <h2 className="mb-3 text-xl font-extrabold">{t('level.activities')}</h2>
            <ul className="flex flex-col gap-3">
              {level.activities.map((a, i) => {
                const ap = profile.activities[a.id];
                return (
                  <li key={a.id}>
                    <ActivityCard
                      to={`${base}/${a.id}`}
                      icon={a.icon}
                      emoji={a.emoji}
                      index={i + 1}
                      title={t(`activity.${a.id}.title`)}
                      desc={t(`activity.${a.id}.desc`)}
                      stars={ap?.bestStars ?? 0}
                      completed={!!ap?.completed}
                      color={level.softColor}
                      statusLabel={ap?.completed ? t('level.done') : undefined}
                    />
                  </li>
                );
              })}
            </ul>
            <h2 className="mb-3 mt-8 text-xl font-extrabold">{t('level.assessment')}</h2>
            <ActivityCard
              to={`${base}/${ASSESSMENT_ID}`}
              icon="trophy"
              title={t('level.assessment')}
              desc={
                assessmentOpen || assessment
                  ? `${t('level.assessmentDesc', { pct })}${assessment ? ` · ${t('level.best', { pct: Math.round(assessment.bestScore * 100) })}` : ''}`
                  : t('level.assessmentLocked')
              }
              stars={assessment?.passed ? 3 : 0}
              completed={!!assessment?.passed}
              locked={!assessmentOpen && !assessment?.passed}
              color={level.color}
              statusLabel={assessment?.passed ? t('level.passed') : undefined}
            />
          </>
        )}
      </main>
    </div>
  );
}
