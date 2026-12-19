import type { Lang } from '../../types';

/** The 26 letters of the basic Latin alphabet, lower case. */
export const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');

/**
 * Letter names written so that speech synthesis says the name of the letter
 * (a lone "A" is often read as the English article, a lone "E" is swallowed).
 */
export const letterNames: Record<Lang, Record<string, string>> = {
  en: {
    a: 'ay', b: 'bee', c: 'see', d: 'dee', e: 'ee', f: 'ef', g: 'gee', h: 'aitch', i: 'eye', j: 'jay', k: 'kay', l: 'el', m: 'em',
    n: 'en', o: 'oh', p: 'pee', q: 'cue', r: 'ar', s: 'ess', t: 'tee', u: 'you', v: 'vee', w: 'double you', x: 'ex', y: 'why', z: 'zed',
  },
  de: {
    a: 'A', b: 'Be', c: 'Ze', d: 'De', e: 'Eh', f: 'Eff', g: 'Ge', h: 'Ha', i: 'Ih', j: 'Jott', k: 'Ka', l: 'Ell', m: 'Emm',
    n: 'Enn', o: 'Oh', p: 'Pe', q: 'Ku', r: 'Err', s: 'Ess', t: 'Te', u: 'Uh', v: 'Fau', w: 'We', x: 'Ix', y: 'Ypsilon', z: 'Zett',
  },
  fr: {
    a: 'a', b: 'bé', c: 'cé', d: 'dé', e: 'eu', f: 'effe', g: 'gé', h: 'hache', i: 'i', j: 'ji', k: 'ka', l: 'elle', m: 'emme',
    n: 'enne', o: 'o', p: 'pé', q: 'ku', r: 'erre', s: 'esse', t: 'té', u: 'u', v: 'vé', w: 'double vé', x: 'ixe', y: 'i grec', z: 'zède',
  },
};

export const letterName = (lang: Lang, letter: string): string => letterNames[lang][letter.toLowerCase()] ?? letter;

/** Letters that look alike, used as tempting but fair distractors. */
export const lookAlike: Record<string, string[]> = {
  b: ['d', 'p', 'h'], d: ['b', 'q', 'p'], p: ['q', 'b', 'd'], q: ['p', 'g', 'd'], m: ['n', 'w'], n: ['m', 'h', 'u'], u: ['n', 'v'],
  w: ['m', 'v'], i: ['l', 'j'], l: ['i', 't'], t: ['f', 'l'], f: ['t'], e: ['a', 'c'], a: ['o', 'e'], o: ['a', 'c'], c: ['o', 'e'],
  g: ['q', 'y'], y: ['v', 'g'], v: ['u', 'y'], h: ['n', 'b'], k: ['x', 'h'], x: ['k'], s: ['z'], z: ['s'], r: ['n'], j: ['i'],
};

/** Capitals that look alike. */
export const lookAlikeUpper: Record<string, string[]> = {
  B: ['D', 'P', 'R'], D: ['O', 'B'], P: ['R', 'B', 'F'], R: ['P', 'B', 'K'], E: ['F'], F: ['E', 'P'], M: ['N', 'W'], N: ['M', 'H'],
  W: ['M', 'V'], O: ['Q', 'C', 'D'], Q: ['O', 'G'], C: ['G', 'O'], G: ['C', 'Q'], I: ['L', 'T'], L: ['I', 'J'], T: ['I', 'Y'],
  U: ['V', 'J'], V: ['U', 'Y'], Y: ['V', 'X'], X: ['K', 'Y'], K: ['X', 'R'], H: ['N', 'A'], A: ['H', 'V'], J: ['L', 'U'], S: ['Z'], Z: ['S'],
};
