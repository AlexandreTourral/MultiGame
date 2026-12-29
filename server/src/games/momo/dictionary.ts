import { existsSync, readFileSync } from 'fs';
import path from 'path';
import { gunzipSync } from 'zlib';

const WORDS_FILE = path.join('data', 'mots-fr.txt.gz');

/** Le fichier est à la racine du serveur, que le code tourne depuis `src` ou depuis `dist`. */
function locate(): string {
  let dir = __dirname;
  while (!existsSync(path.join(dir, WORDS_FILE))) {
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error(`${WORDS_FILE} introuvable`);
    dir = parent;
  }
  return path.join(dir, WORDS_FILE);
}

let list: string[] | null = null;
let set: Set<string> | null = null;

/** Mots français en majuscules, sans accents ni tirets. Chargés à la première partie. */
export function frenchWords(): string[] {
  list ??= gunzipSync(readFileSync(locate())).toString('utf8').split('\n');
  return list;
}

export function isFrenchWord(word: string): boolean {
  set ??= new Set(frenchWords());
  return set.has(word);
}

export function normalizeWord(word: string): string {
  return word
    .replace(/œ/gi, 'oe')
    .replace(/æ/gi, 'ae')
    .normalize('NFD')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}
