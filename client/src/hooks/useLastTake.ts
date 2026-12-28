import { useState } from 'react';
import type { Card, PublicGameState } from '@district-noir/shared';

/** Cartes de la dernière prise vue à l'écran, avec un numéro pour rejouer l'effet à chaque prise. */
export function useLastTake(state: PublicGameState): { id: number; cards: Card[] } {
  const collected = state.players.flatMap((p) => p.collected);
  const [seen, setSeen] = useState({ ids: new Set(collected.map((c) => c.id)), take: { id: 0, cards: [] as Card[] } });

  if (collected.length !== seen.ids.size) {
    const cards = collected.filter((c) => !seen.ids.has(c.id));
    setSeen({ ids: new Set(collected.map((c) => c.id)), take: { id: seen.take.id + 1, cards } });
  }
  return seen.take;
}
