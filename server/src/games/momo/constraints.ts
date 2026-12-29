import type { MomoCard } from '../../../../shared/src/types/games/momo';

export interface Constraints {
  required: string[];
  forbidden: string[];
  themes: string[];
}

/** Applique les inversions, puis annule les lettres présentes des deux côtés. */
export function resolveConstraints(cards: MomoCard[]): Constraints {
  const letters = (kind: 'required' | 'forbidden') => cards.flatMap((c) => (c.kind === kind ? [c.letter] : []));
  const inverted = cards.filter((c) => c.kind === 'inversion').length % 2 === 1;
  const required = letters(inverted ? 'forbidden' : 'required');
  const forbidden = letters(inverted ? 'required' : 'forbidden');
  for (const letter of [...required]) {
    const clash = forbidden.indexOf(letter);
    if (clash < 0) continue;
    forbidden.splice(clash, 1);
    required.splice(required.indexOf(letter), 1);
  }
  return {
    required: required.sort(),
    forbidden: [...new Set(forbidden)].sort(),
    themes: cards.flatMap((c) => (c.kind === 'theme' ? c.themes : [])),
  };
}

/** Raison pour laquelle un mot ne respecte pas les lettres, ou `null` s'il convient. */
export function letterFault(word: string, { required, forbidden }: Constraints): string | null {
  const banned = forbidden.find((letter) => word.includes(letter));
  if (banned) return `il contient un ${banned}`;
  const count = (list: Iterable<string>, letter: string) => [...list].filter((l) => l === letter).length;
  const missing = required.find((letter) => count(word, letter) < count(required, letter));
  if (!missing) return null;
  const needed = count(required, missing);
  return needed > 1 ? `il faut ${needed} fois la lettre ${missing}` : `il manque un ${missing}`;
}

const SHARED_ROOT = 5;

/** Vrai pour « chant » et « chanter » : l'un commence l'autre, ou les deux partagent un long début. */
export function sameRoot(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (short.length >= 3 && long.startsWith(short)) return true;
  return a === b || (short.length > SHARED_ROOT && short.slice(0, SHARED_ROOT) === long.slice(0, SHARED_ROOT) && long.length - short.length <= 4);
}
