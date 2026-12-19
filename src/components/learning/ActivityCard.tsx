import { Check, Lock, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ObjectKind } from '../../types';
import { ObjectIcon } from '../common/ObjectIcon';
import { StarRow } from '../common/Stars';

interface Props {
  to: string;
  icon: ObjectKind | 'trophy';
  emoji?: string;
  title: string;
  desc: string;
  stars?: number;
  completed: boolean;
  locked?: boolean;
  color: string;
  index?: number;
  statusLabel?: string;
}

export function ActivityCard({ to, icon, emoji, title, desc, stars = 0, completed, locked, color, index, statusLabel }: Props) {
  const inner = (
    <>
      <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl" style={{ background: color }}>
        {icon === 'trophy' ? (
          <Trophy className="h-8 w-8 text-charcoal" aria-hidden="true" />
        ) : emoji ? (
          <span className="emoji text-4xl" aria-hidden="true">
            {emoji}
          </span>
        ) : (
          <ObjectIcon kind={icon} size={44} />
        )}
        {index !== undefined ? (
          <span className="absolute -left-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-black shadow-soft" aria-hidden="true">
            {index}
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-lg font-extrabold leading-snug">{title}</span>
        <span className="text-sm text-muted">{desc}</span>
        {statusLabel ? <span className="sr-only">{statusLabel}</span> : null}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        {locked ? (
          <Lock className="h-6 w-6 text-muted" aria-hidden="true" />
        ) : completed ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage" aria-hidden="true">
            <Check className="h-5 w-5 text-charcoal" strokeWidth={3} />
          </span>
        ) : null}
        {stars > 0 ? <StarRow filled={stars} size={20} /> : null}
      </span>
    </>
  );
  const cls = 'flex items-center gap-4 rounded-3xl bg-white p-4 shadow-soft transition';
  if (locked) {
    return (
      <div className={`${cls} opacity-70`} aria-disabled="true">
        {inner}
      </div>
    );
  }
  return (
    <Link to={to} className={`${cls} hover:shadow-lift active:scale-[0.99]`}>
      {inner}
    </Link>
  );
}
