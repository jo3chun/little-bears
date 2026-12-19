import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { ObjectIcon } from '../components/common/ObjectIcon';
import { useLanguage } from '../hooks/useLanguage';

export default function NotFoundPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-8 text-center">
      <ObjectIcon kind="snail" size={96} />
      <h1 className="text-2xl font-black">{t('error.notFound')}</h1>
      <Button size="lg" onClick={() => navigate('/')}>
        {t('error.goHome')}
      </Button>
    </main>
  );
}
