import { useNavigate } from 'react-router-dom';
import { Headphones, Layers, Lock, WifiOff } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Bear } from '../components/common/Bear';
import { SubjectArt } from '../components/learning/SubjectArt';
import { subjects } from '../data/levels';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { SoundToggle } from '../components/navigation/SoundToggle';
import { useLanguage } from '../hooks/useLanguage';
import { useProfiles } from '../hooks/useProfiles';
import { sounds } from '../services/sound';

export default function HomePage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { profiles } = useProfiles();

  const start = () => {
    sounds.unlock(); // browsers allow audio only after a tap
    navigate('/profiles');
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="safe-top mx-auto flex w-full max-w-5xl items-center justify-end gap-2 px-4 pt-3">
        <SoundToggle />
        <LanguageSelector />
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-8 text-center">
        <div className="anim-pop flex h-44 w-44 items-end justify-center overflow-hidden rounded-full bg-mustard-soft">
          <Bear size={118} wave className="-mb-3" />
        </div>
        <h1 className="mt-6 text-3xl font-black leading-tight sm:text-5xl">{t('home.welcome')}</h1>
        <p className="mt-4 max-w-xl text-lg text-muted sm:text-xl">{t('home.intro')}</p>

        <ul className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
          {subjects.map((s) => (
            <li key={s.id} className="flex flex-col items-center gap-2 rounded-3xl px-3 py-4" style={{ background: s.softColor }}>
              <SubjectArt subject={s.id} size={40} />
              <span className="font-extrabold">{t(`subject.${s.id}.name`)}</span>
            </li>
          ))}
        </ul>

        <Button size="xl" className="mt-8 w-full max-w-sm" onClick={start}>
          {t('home.start')}
        </Button>

        <ul className="mt-10 grid w-full max-w-xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
          {[
            { icon: <Layers className="h-5 w-5" />, text: t('home.feature1'), bg: 'bg-sage-soft' },
            { icon: <Headphones className="h-5 w-5" />, text: t('home.feature2'), bg: 'bg-dusty-soft' },
            { icon: <WifiOff className="h-5 w-5" />, text: t('home.feature3'), bg: 'bg-mustard-soft' },
          ].map((f) => (
            <li key={f.text} className={`flex items-center gap-3 rounded-2xl ${f.bg} px-4 py-3 font-semibold`}>
              {f.icon}
              {f.text}
            </li>
          ))}
        </ul>
      </main>

      <footer className="safe-bottom mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4">
        <span className="text-sm text-muted">{profiles.length ? '' : t('profiles.privacy')}</span>
        <Button variant="ghost" icon={<Lock className="h-5 w-5" />} onClick={() => navigate('/parent')}>
          {t('home.parents')}
        </Button>
      </footer>
    </div>
  );
}
