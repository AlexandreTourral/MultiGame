import type { BaseView } from '../table';

/** `null` : colonne retirée. `value: null` : carte face cachée. */
export type SkyjoSlot = { value: number | null } | null;
export type SkyjoStep = 'REVEAL' | 'DRAW' | 'PLACE_DECK' | 'PLACE_DISCARD' | 'FLIP' | 'ROUND_END';

export interface SkyjoPlayer {
  id: string;
  /** 12 emplacements, ligne par ligne (4 colonnes, 3 lignes). */
  grid: SkyjoSlot[];
  total: number;
  roundScore: number | null;
  doubled: boolean;
}

export interface SkyjoView extends BaseView {
  round: number;
  step: SkyjoStep;
  currentId: string | null;
  closerId: string | null;
  players: SkyjoPlayer[];
  deckCount: number;
  discardTop: number | null;
  /** Carte en main du joueur actif. Cachée aux autres quand elle vient de la pioche. */
  held: number | null;
}

export type SkyjoAction =
  | { type: 'REVEAL'; slot: number }
  | { type: 'DRAW_DECK' }
  | { type: 'TAKE_DISCARD' }
  | { type: 'SWAP'; slot: number }
  | { type: 'DISCARD' }
  | { type: 'FLIP'; slot: number }
  | { type: 'NEXT_ROUND' };
