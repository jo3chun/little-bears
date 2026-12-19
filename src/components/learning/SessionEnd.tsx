import { useNavigate } from 'react-router-dom';
import { ArrowRight, RotateCcw, Award, List } from 'lucide-react';
import type { LevelDef } from '../../types';
import type { SessionResult } from '../../services/progressService';
import { achievements } from '../../data/achievements';
import { Button } from '../common/Button';
import { ObjectIcon } from '../common/ObjectIcon';
import { Bear } from '../common/Bear';
import { StarRow } from '../common/Stars';
import { useLanguage } from '../../hooks/useLanguage';

interface Props {
  result: SessionResult;
  level: LevelDef;
  isAssessment: boolean;
  practiceOnly: boolean;
  nextActivityId?: string;
  onAgain: () => void;
}

export function SessionEnd({ result, level: def, isAssessment, practiceOnly, nextActivityId, onAgain }: Props) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const level = def.id;
  const base = `/learn/${def.subject}`;
  const title = practiceOnly
    ? t(def.subject === 'numbers' ? 'end.intro' : 'end.introLetters')
    : isAssessment
      ? result.completed
        ? t('end.levelPassed', { n: level })
        : t('end.levelNotYet')
      : result.completed
        ? t('end.great')
        : t('end.good');

  return (
    <section className="anim-fade flex flex-col items-center gap-5 py-6 text-center" aria-live="polite">
      <div className="flex h-36 w-36 items-end justify-center overflow-hidden rounded-full bg-mustard-soft">
        <Bear size={96} mood={result.completed || practiceOnly ? 'cheer' : 'happy'} wave={!result.completed && !practiceOnly} className="bear-hop -mb-2" />
      </div>
      <h1 className="text-3xl font-black sm:text-4xl">{title}</h1>
      {!practiceOnly && !isAssessment ? (
        <p className="text-lg text-muted">{result.completed ? t('end.mastered') : t('end.notYet')}</p>
      ) : null}

      {result.stars > 0 ? (
        <div className="flex flex-col items-center gap-1">
          <StarRow filled={result.stars} total={practiceOnly ? 1 : 3} size={52} label={t('end.stars', { n: result.stars })} />
          <p className="font-bold">{t('end.stars', { n: result.stars })}</p>
        </div>
      ) : null}

      {!practiceOnly && result.scored > 0 ? (
        <p className="text-muted">{t('end.score', { c: result.correctFirstTry, t: result.scored })}</p>
      ) : null}

      {result.newBadges.length > 0 ? (
        <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-soft">
          <p className="mb-3 font-extrabold">{t('end.newBadge')}</p>
          <ul className="flex flex-col gap-3">
            {result.newBadges.map((id) => {
              const badge = achievements.find((a) => a.id === id);
              return (
                <li key={id} className="anim-pop flex items-center gap-3 text-left">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full" style={{ background: badge?.color ?? '#E5C77A' }}>
                    {badge?.emoji ? <span className="emoji text-3xl">{badge.emoji}</span> : <ObjectIcon kind={badge?.icon ?? 'star'} size={36} />}
                  </span>
                  <span>
                    <span className="block font-extrabold">{t(`badge.${id}.name`)}</span>
                    <span className="block text-sm text-muted">{t(`badge.${id}.desc`)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="mt-2 flex w-full max-w-md flex-col gap-3">
        {isAssessment && result.completed ? (
          <>
            {level < 5 ? (
              <Button size="xl" full icon={<ArrowRight className="h-6 w-6" />} onClick={() => navigate(`${base}/${level + 1}`)}>
                {t('end.nextLevel', { n: level + 1 })}
              </Button>
            ) : null}
            <Button size="lg" variant="secondary" full icon={<Award className="h-5 w-5" />} onClick={() => navigate('/rewards')}>
              {t('end.certificate')}
            </Button>
          </>
        ) : result.completed && nextActivityId ? (
          <Button size="xl" full icon={<ArrowRight className="h-6 w-6" />} onClick={() => navigate(`/play/${def.subject}/${level}/${nextActivityId}`)}>
            {t('end.next')}
          </Button>
        ) : null}
        <Button size="lg" variant={result.completed ? 'secondary' : 'primary'} full icon={<RotateCcw className="h-5 w-5" />} onClick={onAgain}>
          {t('end.again')}
        </Button>
        <Button size="lg" variant="ghost" full icon={<List className="h-5 w-5" />} onClick={() => navigate(`${base}/${level}`)}>
          {t('end.backToLevel')}
        </Button>
      </div>
    </section>
  );
}
