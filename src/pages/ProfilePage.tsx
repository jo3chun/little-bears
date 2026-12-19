import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { TopBar } from '../components/navigation/TopBar';
import { Avatar } from '../components/common/AvatarPicker';
import { ProfileForm } from '../components/common/ProfileForm';
import { useLanguage } from '../hooks/useLanguage';
import { useProfiles } from '../hooks/useProfiles';
import { progressFor } from '../hooks/useProgress';

export default function ProfilePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { profiles, create, select } = useProfiles();
  const [adding, setAdding] = useState(profiles.length === 0);

  return (
    <div className="min-h-dvh">
      <TopBar back="/" title={t('profiles.title')} />
      <main className="mx-auto max-w-3xl px-4 pb-12 pt-4 sm:px-6">
        {adding ? (
          <section className="anim-fade rounded-3xl bg-white p-5 shadow-soft sm:p-8">
            <h1 className="mb-1 text-2xl font-black">{t('profiles.create')}</h1>
            {profiles.length === 0 ? <p className="mb-5 text-muted">{t('profiles.empty')}</p> : <div className="mb-5" />}
            <ProfileForm
              onSave={(name, avatar) => {
                create(name, avatar);
                navigate('/learn');
              }}
              onCancel={profiles.length ? () => setAdding(false) : undefined}
            />
          </section>
        ) : (
          <>
            <h1 className="sr-only">{t('profiles.title')}</h1>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {profiles.map((p) => {
                const pr = progressFor(p);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-label={t('profiles.play', { name: p.name })}
                      onClick={() => {
                        select(p.id);
                        navigate('/learn');
                      }}
                      className="flex w-full items-center gap-4 rounded-3xl border-2 border-transparent bg-white p-5 text-left shadow-soft transition hover:border-sage active:scale-[0.99]"
                    >
                      <Avatar kind={p.avatar} size={72} />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-2xl font-black">{p.name}</span>
                        <span className="text-muted">
                          {t('profiles.stars', { n: pr.stars })}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
              <li>
                <button
                  type="button"
                  onClick={() => setAdding(true)}
                  className="flex h-full min-h-28 w-full items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-line bg-transparent p-5 text-lg font-bold text-muted transition hover:border-sage hover:text-charcoal"
                >
                  <Plus className="h-6 w-6" />
                  {t('profiles.add')}
                </button>
              </li>
            </ul>
          </>
        )}
      </main>
    </div>
  );
}
