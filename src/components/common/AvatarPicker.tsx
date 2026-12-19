import type { ObjectKind } from '../../types';
import { ObjectIcon } from './ObjectIcon';
import { useLanguage } from '../../hooks/useLanguage';

export const avatarChoices: ObjectKind[] = ['duck', 'cat', 'fish', 'bird', 'snail', 'flower', 'apple', 'star', 'ball', 'car', 'leaf', 'block'];

export function AvatarPicker({ value, onChange }: { value: ObjectKind; onChange: (k: ObjectKind) => void }) {
  const { t } = useLanguage();
  return (
    <div role="radiogroup" aria-label={t('profiles.avatarLabel')} className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {avatarChoices.map((k) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          aria-label={t('avatar.label', { obj: k })}
          onClick={() => onChange(k)}
          className={`flex aspect-square items-center justify-center rounded-2xl border-2 transition-colors ${
            value === k ? 'border-charcoal bg-mustard-soft' : 'border-line bg-white hover:border-sage'
          }`}
        >
          <ObjectIcon kind={k} size={40} />
        </button>
      ))}
    </div>
  );
}

export function Avatar({ kind, size = 56, className = '' }: { kind: ObjectKind; size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-mustard-soft ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <ObjectIcon kind={kind} size={size * 0.68} />
    </span>
  );
}
