import { useState } from 'react';
import type { ObjectKind } from '../../types';
import { AvatarPicker } from './AvatarPicker';
import { Button } from './Button';
import { useLanguage } from '../../hooks/useLanguage';

interface Props {
  initialName?: string;
  initialAvatar?: ObjectKind;
  onSave: (name: string, avatar: ObjectKind) => void;
  onCancel?: () => void;
}

export function ProfileForm({ initialName = '', initialAvatar = 'duck', onSave, onCancel }: Props) {
  const { t } = useLanguage();
  const [name, setName] = useState(initialName);
  const [avatar, setAvatar] = useState<ObjectKind>(initialAvatar);
  const [error, setError] = useState(false);

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) {
          setError(true);
          return;
        }
        onSave(name, avatar);
      }}
      noValidate
    >
      <label className="flex flex-col gap-2">
        <span className="font-bold">{t('profiles.nameLabel')}</span>
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(false);
          }}
          maxLength={24}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          placeholder={t('profiles.namePlaceholder')}
          aria-invalid={error}
          aria-describedby={error ? 'name-error' : undefined}
          className="min-h-14 rounded-2xl border-2 border-line bg-white px-4 text-xl font-bold outline-none focus:border-dusty-deep"
        />
        {error ? (
          <span id="name-error" role="alert" className="font-semibold text-terracotta-deep">
            {t('profiles.nameRequired')}
          </span>
        ) : null}
      </label>
      <div className="flex flex-col gap-2">
        <span className="font-bold">{t('profiles.avatarLabel')}</span>
        <AvatarPicker value={avatar} onChange={setAvatar} />
      </div>
      <p className="text-sm text-muted">{t('profiles.privacy')}</p>
      <div className="flex flex-wrap justify-end gap-3">
        {onCancel ? (
          <Button variant="secondary" onClick={onCancel}>
            {t('profiles.cancel')}
          </Button>
        ) : null}
        <Button type="submit" size="lg">
          {t('profiles.save')}
        </Button>
      </div>
    </form>
  );
}
