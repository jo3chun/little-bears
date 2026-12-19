import { useCallback, useEffect } from 'react';
import type { Lang, Msg, MsgParams } from '../types';
import { packs, translate, translateMsg } from '../i18n';
import { store } from '../services/storage';
import { useAppData } from './useAppData';

export function useLanguage() {
  const { language } = useAppData();
  const setLanguage = useCallback((lang: Lang) => store.set((d) => ({ ...d, language: lang })), []);
  const t = useCallback((key: string, params?: MsgParams) => translate(language, key, params), [language]);
  const tm = useCallback((msg: Msg) => translateMsg(language, msg), [language]);

  useEffect(() => {
    document.documentElement.lang = packs[language].speechCode.slice(0, 2);
    document.title = translate(language, 'app.name');
  }, [language]);

  return { lang: language, setLanguage, t, tm, pack: packs[language] };
}
