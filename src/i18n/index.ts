import type { Lang, Msg, MsgParams } from '../types';
import en from './en';
import de from './de';
import fr from './fr';
import type { LangPack, Strings } from './types';

export const packs: Record<Lang, LangPack> = { en, de, fr };
export const languages: Lang[] = ['en', 'de', 'fr'];
export type StringKey = keyof Strings;

export function detectLanguage(): Lang {
  const nav = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : [];
  for (const l of nav) {
    const code = l.slice(0, 2).toLowerCase();
    if (code === 'de' || code === 'fr' || code === 'en') return code;
  }
  return 'en';
}

function derive(pack: LangPack, params: MsgParams): Record<string, string> {
  const out: Record<string, string> = {};
  const g = pack.grammar;
  for (const [k, v] of Object.entries(params)) if (v !== undefined) out[k] = String(v);
  const { n, a, b, obj } = params;
  if (typeof params.word === 'number') out.word = g.word(params.word);
  if (typeof a === 'number') out.aWord = g.word(a);
  if (typeof b === 'number') out.bWord = g.word(b);
  if (typeof n === 'number') {
    out.countList = Array.from({ length: n }, (_, i) => g.word(i + 1)).join(', ');
  }
  if (typeof params.op === 'string') out.opWord = pack.strings[`op.${params.op}` as StringKey] ?? params.op;
  if (obj) {
    const noun = pack.nouns[obj];
    out.objSg = noun.sg;
    out.objPl = noun.pl;
    out.ofPl = g.ofPl(obj);
    if (typeof n === 'number') {
      out.qty = g.qty(n, obj);
      out.qtyAcc = g.qtyAcc(n, obj);
      out.thereAre = g.thereAre(n, obj);
    }
    if (typeof a === 'number') {
      out.qtyA = g.qty(a, obj);
      out.qtyAccA = g.qtyAcc(a, obj);
      out.thereAreA = g.thereAre(a, obj);
    }
    if (typeof b === 'number') {
      out.moreB = g.moreB(b, obj);
      out.takeB = g.takeB(b, obj);
    }
  }
  return out;
}

function typography(lang: Lang, s: string): string {
  if (lang !== 'fr') return s;
  return s.replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
}

export function translate(lang: Lang, key: string, params: MsgParams = {}): string {
  const pack = packs[lang];
  const template = pack.strings[key as StringKey] ?? en.strings[key as StringKey] ?? key;
  const values = derive(pack, params);
  const filled = template.replace(/\{(\w+)\}/g, (m, name: string) => values[name] ?? m);
  return typography(lang, filled);
}

export function translateMsg(lang: Lang, msg: Msg): string {
  return translate(lang, msg.key, msg.params);
}

/** Capitalise first letter (for nouns used at sentence start in English/French) */
export function capitalise(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
