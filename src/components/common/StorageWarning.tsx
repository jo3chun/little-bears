import { useEffect, useState } from 'react';
import { isStorageOk, store } from '../../services/storage';
import { useLanguage } from '../../hooks/useLanguage';

export function StorageWarning() {
  const { t } = useLanguage();
  const [ok, setOk] = useState(isStorageOk());
  useEffect(() => store.subscribe(() => setOk(isStorageOk())), []);
  if (ok) return null;
  return (
    <div role="alert" className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto max-w-lg rounded-2xl bg-terracotta-soft px-4 py-3 text-center font-bold text-terracotta-deep shadow-lift">
      {t('error.storage')}
    </div>
  );
}
