import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from './Button';
import { useLanguage } from '../../hooks/useLanguage';

/** Registers the service worker (offline support) and offers an update when a new version is deployed. */
export function UpdatePrompt() {
  const { t } = useLanguage();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({ immediate: true });
  if (!needRefresh) return null;
  return (
    <div role="status" className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 shadow-lift">
      <span className="font-bold">{t('update.ready')}</span>
      <Button onClick={() => updateServiceWorker(true)}>{t('update.reload')}</Button>
    </div>
  );
}
