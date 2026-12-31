import { useEffect, useState } from 'react';
import type { PublicGameState } from '@district-noir/shared';

export type TableStage = 'live' | 'roundEnd' | 'roundBanner';

const ROUND_END_MS = 900;
const BANNER_MS = 1500;

/** Le serveur enchaîne la dernière action et la nouvelle donne : on reconstitue la table telle qu'elle était entre les deux. */
function betweenRounds(next: PublicGameState, previousRound: number): PublicGameState {
  const [a, b] = next.players;
  if (!a || !b) return next;
  const emptied = { handCount: 0, actionsRemainingThisRound: 0, hasTakenThisRound: true };
  return {
    ...next,
    round: previousRound,
    deckCount: next.deckCount + a.handCount + b.handCount,
    myHand: [],
    currentPlayerId: null,
    // Le premier joueur alterne à chaque manche
    roundStarterId: next.roundStarterId === a.id ? b.id : a.id,
    lastAction: null,
    players: [{ ...a, ...emptied }, { ...b, ...emptied }],
  };
}

/** Laisse le temps de voir la fin d'une manche et son bandeau avant d'afficher la suivante. */
export function useStagedGame(latest: PublicGameState): { state: PublicGameState; stage: TableStage } {
  const [shownRound, setShownRound] = useState(latest.round);
  const [stage, setStage] = useState<TableStage>('live');
  const changing = latest.round > shownRound;

  useEffect(() => {
    if (!changing) return;
    const banner = setTimeout(() => setStage('roundBanner'), ROUND_END_MS);
    const deal = setTimeout(() => {
      setShownRound(latest.round);
      setStage('live');
    }, ROUND_END_MS + BANNER_MS);
    return () => {
      clearTimeout(banner);
      clearTimeout(deal);
    };
  }, [changing, latest.round]);

  if (!changing) return { state: latest, stage: 'live' };
  return { state: betweenRounds(latest, shownRound), stage: stage === 'live' ? 'roundEnd' : stage };
}
