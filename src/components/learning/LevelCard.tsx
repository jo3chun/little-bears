import { Check, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { LevelDef } from '../../types';
import { levelPrefix } from '../../data/levels';
import { ObjectIcon } from '../common/ObjectIcon';
import { ProgressBar } from '../common/ProgressBar';
import { useLanguage } from '../../hooks/useLanguage';

interface Props {
  level: LevelDef;
  unlocked: boolean;
  passed: boolean;
  progress: { done: number; total: number; fraction: number };
}

const illustrations: Record<number, string[]> = {
  1: ['block', 'block', 'block'],
  2: ['duck', 'cat', 'fish', 'bird', 'snail'],
  3: ['star', 'star', 'star', 'star', 'star', 'star'],
  4: ['flower', 'flower', 'leaf'],
  5: ['apple', 'apple', 'apple'],
};

export function LevelCard({ level, unlocked, passed, progress }: Props) {
  const { t } = useLanguage();
  const prefix = levelPrefix(level.subject, level.id);
  const name = t(`${prefix}.name`);
  const icons = illustrations[level.id] as Parameters<typeof ObjectIcon>[0]['kind'][];
  return (
    <Link
      to={`/learn/${level.subject}/${level.id}`}
      aria-label={`${t('learn.open', { n: level.id, name })}${unlocked ? '' : `. ${t('learn.locked')}`}`}
      className={`group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition hover:shadow-lift active:scale-[0.99] ${
        unlocked ? '' : 'opacity-80'
      }`}
    >
      <div className="flex h-28 items-center justify-center gap-1 px-4" style={{ background: level.softColor }}>
        {level.subject !== 'numbers' ? (
          <span className={`letter text-4xl font-black text-charcoal ${unlocked ? '' : 'grayscale opacity-70'}`} aria-hidden="true">
            {level.art}
          </span>
        ) : level.id === 5 ? (
          <span className={`flex items-center gap-2 text-3xl font-black text-charcoal ${unlocked ? '' : 'grayscale opacity-70'}`} aria-hidden="true">
            <ObjectIcon kind="apple" size={40} />
            <span>+</span>
            <ObjectIcon kind="apple" size={40} />
            <span>=</span>
            <span className="numeral">2</span>
          </span>
        ) : (
          icons.map((k, i) => (
            <span key={i} className={unlocked ? '' : 'grayscale'}>
              <ObjectIcon kind={k} size={level.id === 3 ? 34 : 46} />
            </span>
          ))
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full px-3 py-1 text-sm font-extrabold text-charcoal" style={{ background: level.color }}>
            {t('level.label', { n: level.id })}
          </span>
          {passed ? (
            <span className="inline-flex items-center gap-1 text-sm font-bold text-sage-deep">
              <Check className="h-4 w-4" aria-hidden="true" /> {t('learn.completed')}
            </span>
          ) : !unlocked ? (
            <span className="inline-flex items-center gap-1 text-sm font-bold text-muted">
              <Lock className="h-4 w-4" aria-hidden="true" /> {t('learn.locked')}
            </span>
          ) : null}
        </div>
        <h2 className="text-2xl font-black leading-tight">{name}</h2>
        <p className="text-muted">{t(`${prefix}.objective`)}</p>
        <div className="mt-auto pt-3">
          {unlocked ? (
            <>
              <ProgressBar value={progress.fraction} color={level.color} label={t('learn.progress', { done: progress.done, total: progress.total })} />
              <p className="mt-1.5 text-sm font-semibold text-muted">{t('learn.progress', { done: progress.done, total: progress.total })}</p>
            </>
          ) : (
            <p className="text-sm font-semibold text-muted">{t('learn.lockedHint', { n: level.id - 1 })}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
