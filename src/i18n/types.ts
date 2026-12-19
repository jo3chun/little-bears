import type { Lang, ObjectKind } from '../types';
import type { strings } from './en';

export interface Noun {
  sg: string;
  pl: string;
  g: 'm' | 'f' | 'n';
}

export type Strings = Record<keyof typeof strings, string>;

export interface Grammar {
  qty: (n: number, obj: ObjectKind) => string;
  qtyAcc: (n: number, obj: ObjectKind) => string;
  thereAre: (n: number, obj: ObjectKind) => string;
  ofPl: (obj: ObjectKind) => string;
  moreB: (b: number, obj: ObjectKind) => string;
  takeB: (b: number, obj: ObjectKind) => string;
  word: (n: number) => string;
}

export interface LangPack {
  code: Lang;
  speechCode: string;
  name: string;
  numbers: string[];
  nouns: Record<ObjectKind, Noun>;
  strings: Strings;
  grammar: Grammar;
}
