import type { Lang } from '../../types';
import { languages, packs } from '../../i18n';
import { useLanguage } from '../../hooks/useLanguage';

const short: Record<Lang, string> = { en: 'EN', de: 'DE', fr: 'FR' };

export function LanguageSelector({ full = false }: { full?: boolean }) {
  const { lang, setLanguage, t } = useLanguage();
  return (
    <div role="group" aria-label={t('nav.language')} className="inline-flex shrink-0 rounded-2xl border-2 border-line bg-white p-0.5 shadow-soft sm:p-1">
      {languages.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={packs[l].name}
          onClick={() => setLanguage(l)}
          className={`min-h-9 min-w-9 rounded-xl px-1.5 text-sm font-extrabold sm:min-h-10 sm:min-w-11 sm:px-2.5 transition-colors ${
            lang === l ? 'bg-charcoal text-cream' : 'text-charcoal hover:bg-cream-deep'
          }`}
        >
          {full ? packs[l].name : short[l]}
        </button>
      ))}
    </div>
  );
}
