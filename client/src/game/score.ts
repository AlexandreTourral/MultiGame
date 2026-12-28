import type { Card, SoutienType } from '@district-noir/shared';
import { SERIE_BONUS, SOUTIEN_VALUES } from '@district-noir/shared';
import { SOUTIEN_ORDER } from './cards';

export type HarvestSummary = {
  soutiens: Record<SoutienType, { count: number; points: number }>;
  serie: number;
  alliance: { count: number; points: number };
  trahison: { count: number; points: number };
  ville: number;
  total: number;
};

function countSoutien(cards: Card[], type: SoutienType): number {
  return cards.filter((c) => c.type === 'SOUTIEN' && c.soutienType === type).length;
}

function bonus(cards: Card[], type: 'ALLIANCE' | 'TRAHISON') {
  const matching = cards.filter((c) => c.type === type);
  return { count: matching.length, points: matching.reduce((sum, c) => sum + (c.pointValue ?? 0), 0) };
}

/** Points d'une récolte face à celle de l'adversaire, avec les mêmes règles que le serveur. */
export function summarizeHarvest(mine: Card[], theirs: Card[]): HarvestSummary {
  const soutiens = Object.fromEntries(
    SOUTIEN_ORDER.map((type) => {
      const count = countSoutien(mine, type);
      return [type, { count, points: count > countSoutien(theirs, type) ? SOUTIEN_VALUES[type] : 0 }];
    }),
  ) as HarvestSummary['soutiens'];
  const serie = Math.min(...SOUTIEN_ORDER.map((type) => soutiens[type].count)) * SERIE_BONUS;
  const alliance = bonus(mine, 'ALLIANCE');
  const trahison = bonus(mine, 'TRAHISON');
  const majorities = SOUTIEN_ORDER.reduce((sum, type) => sum + soutiens[type].points, 0);

  return {
    soutiens,
    serie,
    alliance,
    trahison,
    ville: mine.filter((c) => c.type === 'VILLE').length,
    total: majorities + serie + alliance.points + trahison.points,
  };
}
