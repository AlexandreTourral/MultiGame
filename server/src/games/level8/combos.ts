import { LEVEL8_MAX_VALUE } from '../../../../shared/src/level8';
import type {
  Level8Card,
  Level8Color,
  Level8Group,
  Level8Requirement,
} from '../../../../shared/src/types/games/level8';

export const LEVEL8_COLORS: Level8Color[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

type Pool = { numbers: Level8Card[]; jokers: Level8Card[] };

/** Complète avec des jokers, à condition de garder au moins une vraie carte. */
function fill(pool: Pool, naturals: Level8Card[], size: number): Level8Card[] | null {
  const missing = size - naturals.length;
  if (naturals.length === 0 || missing > pool.jokers.length) return null;
  return pool.jokers.slice(0, missing);
}

function candidates(req: Level8Requirement, pool: Pool, color: Level8Color | null): Level8Group[] {
  const groups: Level8Group[] = [];
  // Les cartes de la couleur visée sont gardées pour le groupe de couleur
  const find = (value: number, count: number) =>
    pool.numbers
      .filter((c) => c.value === value)
      .sort((a, b) => Number(a.color === color) - Number(b.color === color))
      .slice(0, count);

  if (req.kind === 'SET') {
    for (let value = 1; value <= LEVEL8_MAX_VALUE; value++) {
      const naturals = find(value, req.size);
      const jokers = fill(pool, naturals, req.size);
      if (jokers) groups.push({ kind: 'SET', cards: [...naturals, ...jokers], value, start: null, color: null });
    }
  } else if (req.kind === 'RUN') {
    for (let start = 1; start <= LEVEL8_MAX_VALUE - req.size + 1; start++) {
      const line = Array.from({ length: req.size }, (_, i) => find(start + i, 1)[0]);
      const jokers = fill(pool, line.filter(Boolean), req.size)?.slice();
      if (jokers) groups.push({ kind: 'RUN', cards: line.map((c) => c ?? jokers.shift()!), start, value: null, color: null });
    }
  } else {

    const naturals = pool.numbers.filter((c) => c.color === color).slice(0, req.size);
    const jokers = fill(pool, naturals, req.size);
    if (jokers) groups.push({ kind: 'COLOR', cards: [...naturals, ...jokers], color, start: null, value: null });
  }
  return groups;
}

/** Cherche dans la main de quoi poser le niveau, avec le moins de jokers possible. */
export function findCombination(hand: Level8Card[], requirements: Level8Requirement[]): Level8Group[] | null {
  const jokersIn = (groups: Level8Group[]) => groups.flatMap((g) => g.cards).filter((c) => c.kind === 'joker').length;
  let best: Level8Group[] | null = null;
  let bestJokers = Infinity;

  const search = (index: number, pool: Pool, color: Level8Color | null, done: Level8Group[]) => {
    if (bestJokers === 0) return;
    const used = jokersIn(done);
    if (used >= bestJokers) return;
    if (index === requirements.length) {
      best = done;
      bestJokers = used;
      return;
    }
    for (const group of candidates(requirements[index], pool, color)) {
      const ids = new Set(group.cards.map((c) => c.id));
      const rest = { numbers: pool.numbers.filter((c) => !ids.has(c.id)), jokers: pool.jokers.filter((c) => !ids.has(c.id)) };
      search(index + 1, rest, color, [...done, group]);
    }
  };

  const pool: Pool = { numbers: hand.filter((c) => c.kind === 'number'), jokers: hand.filter((c) => c.kind === 'joker') };
  const colors = requirements.some((r) => r.kind === 'COLOR') ? LEVEL8_COLORS : [null];
  for (const color of colors) search(0, pool, color, []);
  return best;
}
