import type { Lang } from '../../types';

/**
 * Picture words per language. `s` marks short, regular words that children can sound out
 * and build letter by letter. German nouns keep their capital letter; `g` is the grammatical
 * gender used to build little sentences. Swiss spelling: no ß.
 */
export interface PicWord {
  w: string;
  e: string;
  g?: 'm' | 'f' | 'n';
  s?: 1;
}

export const wordBank: Record<Lang, PicWord[]> = {
  en: [
    { w: 'cat', e: '🐱', s: 1 }, { w: 'dog', e: '🐶', s: 1 }, { w: 'sun', e: '☀️', s: 1 }, { w: 'hat', e: '🎩', s: 1 },
    { w: 'bed', e: '🛏️', s: 1 }, { w: 'pig', e: '🐷', s: 1 }, { w: 'bus', e: '🚌', s: 1 }, { w: 'cup', e: '☕', s: 1 },
    { w: 'fox', e: '🦊', s: 1 }, { w: 'box', e: '📦', s: 1 }, { w: 'hen', e: '🐔', s: 1 }, { w: 'pen', e: '🖊️', s: 1 },
    { w: 'web', e: '🕸️', s: 1 }, { w: 'bug', e: '🐛', s: 1 }, { w: 'egg', e: '🥚', s: 1 }, { w: 'ant', e: '🐜', s: 1 },
    { w: 'bat', e: '🦇', s: 1 }, { w: 'map', e: '🗺️', s: 1 }, { w: 'van', e: '🚐', s: 1 }, { w: 'nut', e: '🥜', s: 1 },
    { w: 'net', e: '🥅', s: 1 }, { w: 'can', e: '🥫', s: 1 }, { w: 'log', e: '🪵', s: 1 }, { w: 'car', e: '🚗', s: 1 },
    { w: 'fish', e: '🐟', s: 1 }, { w: 'duck', e: '🦆', s: 1 }, { w: 'frog', e: '🐸', s: 1 }, { w: 'milk', e: '🥛', s: 1 },
    { w: 'sock', e: '🧦', s: 1 }, { w: 'star', e: '⭐', s: 1 }, { w: 'moon', e: '🌙' }, { w: 'tree', e: '🌳' },
    { w: 'bee', e: '🐝' }, { w: 'cow', e: '🐮' }, { w: 'owl', e: '🦉' }, { w: 'key', e: '🔑' }, { w: 'cake', e: '🎂' },
    { w: 'kite', e: '🪁' }, { w: 'ball', e: '⚽' }, { w: 'book', e: '📖' }, { w: 'lion', e: '🦁' }, { w: 'bear', e: '🐻' },
    { w: 'goat', e: '🐐' }, { w: 'apple', e: '🍎' }, { w: 'horse', e: '🐴' }, { w: 'house', e: '🏠' }, { w: 'mouse', e: '🐭' },
    { w: 'rabbit', e: '🐰' }, { w: 'snake', e: '🐍' }, { w: 'zebra', e: '🦓' }, { w: 'queen', e: '👸' }, { w: 'juice', e: '🧃' },
    { w: 'octopus', e: '🐙' }, { w: 'umbrella', e: '☂️' }, { w: 'whale', e: '🐳' }, { w: 'yo-yo', e: '🪀' }, { w: 'ice', e: '🧊' },
    { w: 'nest', e: '🪺', s: 1 }, { w: 'ship', e: '🚢' }, { w: 'rose', e: '🌹' }, { w: 'tomato', e: '🍅' },
  ],
  de: [
    { w: 'Ei', e: '🥚', g: 'n', s: 1 }, { w: 'Eis', e: '🍦', g: 'n', s: 1 }, { w: 'Hut', e: '👒', g: 'm', s: 1 },
    { w: 'Bus', e: '🚌', g: 'm', s: 1 }, { w: 'Ohr', e: '👂', g: 'n', s: 1 }, { w: 'Uhr', e: '⌚', g: 'f', s: 1 },
    { w: 'Kuh', e: '🐮', g: 'f', s: 1 }, { w: 'Zug', e: '🚆', g: 'm', s: 1 }, { w: 'Wal', e: '🐳', g: 'm', s: 1 },
    { w: 'Rose', e: '🌹', g: 'f', s: 1 }, { w: 'Nase', e: '👃', g: 'f', s: 1 }, { w: 'Hase', e: '🐰', g: 'm', s: 1 },
    { w: 'Maus', e: '🐭', g: 'f', s: 1 }, { w: 'Haus', e: '🏠', g: 'n', s: 1 }, { w: 'Hund', e: '🐶', g: 'm', s: 1 },
    { w: 'Mond', e: '🌙', g: 'm', s: 1 }, { w: 'Ball', e: '⚽', g: 'm', s: 1 }, { w: 'Bett', e: '🛏️', g: 'n', s: 1 },
    { w: 'Igel', e: '🦔', g: 'm', s: 1 }, { w: 'Ente', e: '🦆', g: 'f', s: 1 }, { w: 'Eule', e: '🦉', g: 'f', s: 1 },
    { w: 'Auto', e: '🚗', g: 'n', s: 1 }, { w: 'Sofa', e: '🛋️', g: 'n', s: 1 }, { w: 'Lama', e: '🦙', g: 'n', s: 1 },
    { w: 'Kiwi', e: '🥝', g: 'f', s: 1 }, { w: 'Oma', e: '👵', g: 'f', s: 1 }, { w: 'Opa', e: '👴', g: 'm', s: 1 },
    { w: 'Nest', e: '🪺', g: 'n', s: 1 }, { w: 'Pilz', e: '🍄', g: 'm', s: 1 }, { w: 'Dose', e: '🥫', g: 'f', s: 1 },
    { w: 'Tasse', e: '☕', g: 'f', s: 1 }, { w: 'Affe', e: '🐒', g: 'm' }, { w: 'Apfel', e: '🍎', g: 'm' },
    { w: 'Ameise', e: '🐜', g: 'f' }, { w: 'Baum', e: '🌳', g: 'm' }, { w: 'Biene', e: '🐝', g: 'f' }, { w: 'Buch', e: '📖', g: 'n' },
    { w: 'Banane', e: '🍌', g: 'f' }, { w: 'Fisch', e: '🐟', g: 'm' }, { w: 'Frosch', e: '🐸', g: 'm' }, { w: 'Fuchs', e: '🦊', g: 'm' },
    { w: 'Geschenk', e: '🎁', g: 'n' }, { w: 'Hand', e: '✋', g: 'f' }, { w: 'Insel', e: '🏝️', g: 'f' }, { w: 'Jacke', e: '🧥', g: 'f' },
    { w: 'Katze', e: '🐱', g: 'f' }, { w: 'Kerze', e: '🕯️', g: 'f' }, { w: 'Kuchen', e: '🎂', g: 'm' }, { w: 'Milch', e: '🥛', g: 'f' },
    { w: 'Nuss', e: '🥜', g: 'f' }, { w: 'Pinguin', e: '🐧', g: 'm' }, { w: 'Qualle', e: '🪼', g: 'f' }, { w: 'Rakete', e: '🚀', g: 'f' },
    { w: 'Sonne', e: '☀️', g: 'f' }, { w: 'Stern', e: '⭐', g: 'm' }, { w: 'Socke', e: '🧦', g: 'f' }, { w: 'Tomate', e: '🍅', g: 'f' },
    { w: 'Vogel', e: '🐦', g: 'm' }, { w: 'Wolke', e: '☁️', g: 'f' }, { w: 'Zebra', e: '🦓', g: 'n' }, { w: 'Zitrone', e: '🍋', g: 'f' },
    { w: 'Computer', e: '💻', g: 'm' }, { w: 'Gabel', e: '🍴', g: 'f' },
  ],
  fr: [
    { w: 'lit', e: '🛏️', g: 'm', s: 1 }, { w: 'bus', e: '🚌', g: 'm', s: 1 }, { w: 'rat', e: '🐀', g: 'm', s: 1 },
    { w: 'sac', e: '🎒', g: 'm', s: 1 }, { w: 'lune', e: '🌙', g: 'f', s: 1 }, { w: 'moto', e: '🏍️', g: 'f', s: 1 },
    { w: 'robe', e: '👗', g: 'f', s: 1 }, { w: 'kiwi', e: '🥝', g: 'm', s: 1 }, { w: 'lama', e: '🦙', g: 'm', s: 1 },
    { w: 'nid', e: '🪺', g: 'm', s: 1 }, { w: 'vélo', e: '🚲', g: 'm', s: 1 }, { w: 'tasse', e: '☕', g: 'f', s: 1 },
    { w: 'pomme', e: '🍎', g: 'f', s: 1 }, { w: 'lion', e: '🦁', g: 'm', s: 1 }, { w: 'jus', e: '🧃', g: 'm', s: 1 },
    { w: 'riz', e: '🍚', g: 'm', s: 1 }, { w: 'ours', e: '🐻', g: 'm', s: 1 }, { w: 'tomate', e: '🍅', g: 'f', s: 1 },
    { w: 'abeille', e: '🐝', g: 'f' }, { w: 'ananas', e: '🍍', g: 'm' }, { w: 'arbre', e: '🌳', g: 'm' }, { w: 'avion', e: '✈️', g: 'm' },
    { w: 'ballon', e: '🎈', g: 'm' }, { w: 'banane', e: '🍌', g: 'f' }, { w: 'bateau', e: '⛵', g: 'm' }, { w: 'canard', e: '🦆', g: 'm' },
    { w: 'cadeau', e: '🎁', g: 'm' }, { w: 'chat', e: '🐱', g: 'm' }, { w: 'chien', e: '🐶', g: 'm' }, { w: 'citron', e: '🍋', g: 'm' },
    { w: 'dauphin', e: '🐬', g: 'm' }, { w: 'escargot', e: '🐌', g: 'm' }, { w: 'éléphant', e: '🐘', g: 'm' }, { w: 'étoile', e: '⭐', g: 'f' },
    { w: 'fleur', e: '🌸', g: 'f' }, { w: 'fusée', e: '🚀', g: 'f' }, { w: 'fraise', e: '🍓', g: 'f' }, { w: 'gâteau', e: '🎂', g: 'm' },
    { w: 'girafe', e: '🦒', g: 'f' }, { w: 'hibou', e: '🦉', g: 'm' }, { w: 'île', e: '🏝️', g: 'f' }, { w: 'koala', e: '🐨', g: 'm' },
    { w: 'lapin', e: '🐰', g: 'm' }, { w: 'livre', e: '📖', g: 'm' }, { w: 'maison', e: '🏠', g: 'f' }, { w: 'main', e: '✋', g: 'f' },
    { w: 'nez', e: '👃', g: 'm' }, { w: 'nuage', e: '☁️', g: 'm' }, { w: 'orange', e: '🍊', g: 'f' }, { w: 'oreille', e: '👂', g: 'f' },
    { w: 'poisson', e: '🐟', g: 'm' }, { w: 'poule', e: '🐔', g: 'f' }, { w: 'pizza', e: '🍕', g: 'f' }, { w: 'renard', e: '🦊', g: 'm' },
    { w: 'soleil', e: '☀️', g: 'm' }, { w: 'souris', e: '🐭', g: 'f' }, { w: 'tortue', e: '🐢', g: 'f' }, { w: 'train', e: '🚆', g: 'm' },
    { w: 'usine', e: '🏭', g: 'f' }, { w: 'vache', e: '🐮', g: 'f' }, { w: 'wagon', e: '🚃', g: 'm' }, { w: 'yoyo', e: '🪀', g: 'm' },
    { w: 'zèbre', e: '🦓', g: 'm' }, { w: 'dé', e: '🎲', g: 'm' }, { w: 'taxi', e: '🚕', g: 'm' },
  ],
};

/** The picture word used to introduce each letter ("B as in Ball"). Missing letters are introduced without a picture. */
export const letterWords: Record<Lang, Record<string, string>> = {
  en: {
    a: 'apple', b: 'ball', c: 'cat', d: 'dog', e: 'egg', f: 'fish', g: 'goat', h: 'hat', i: 'ice', j: 'juice', k: 'kite', l: 'lion', m: 'moon',
    n: 'nest', o: 'octopus', p: 'pig', q: 'queen', r: 'rabbit', s: 'sun', t: 'tree', u: 'umbrella', v: 'van', w: 'whale', x: 'box', y: 'yo-yo', z: 'zebra',
  },
  de: {
    a: 'Affe', b: 'Ball', c: 'Computer', d: 'Dose', e: 'Ente', f: 'Fisch', g: 'Geschenk', h: 'Hut', i: 'Igel', j: 'Jacke', k: 'Katze', l: 'Lama',
    m: 'Maus', n: 'Nase', o: 'Ohr', p: 'Pilz', q: 'Qualle', r: 'Rose', s: 'Sonne', t: 'Tasse', u: 'Uhr', v: 'Vogel', w: 'Wal', x: 'Fuchs', z: 'Zebra',
  },
  fr: {
    a: 'avion', b: 'ballon', c: 'canard', d: 'dauphin', e: 'escargot', f: 'fleur', g: 'girafe', h: 'hibou', i: 'île', j: 'jus', k: 'kiwi', l: 'lune',
    m: 'maison', n: 'nid', o: 'ours', p: 'pomme', r: 'robe', s: 'soleil', t: 'tortue', u: 'usine', v: 'vache', w: 'wagon', x: 'taxi', y: 'yoyo', z: 'zèbre',
  },
};

export function findWord(lang: Lang, w: string): PicWord | undefined {
  return wordBank[lang].find((x) => x.w === w);
}

/** First letter of a word, lower case, without accents (é → e). */
export function firstLetter(w: string): string {
  return w.charAt(0).normalize('NFD').charAt(0).toLowerCase();
}

/** Only plain letters a–z (used for tracing and letter tiles). */
export const isPlain = (w: string): boolean => /^[a-zA-Z]+$/.test(w);
