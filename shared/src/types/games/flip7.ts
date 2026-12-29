import type { BaseView } from '../table';

export type Flip7Special = 'FREEZE' | 'FLIP3' | 'SECOND';
/** 'x2' ou un bonus à ajouter. */
export type Flip7Modifier = 'x2' | 2 | 4 | 6 | 8 | 10;
export type Flip7Status = 'IN' | 'STAYED' | 'FROZEN' | 'BUST' | 'FLIP7';

export interface Flip7Player {
  id: string;
  numbers: number[];
  modifiers: Flip7Modifier[];
  secondChance: boolean;
  status: Flip7Status;
  /** Le doublon qui a fait sauter le joueur. */
  bustOn: number | null;
  roundScore: number;
  total: number;
}

export interface Flip7View extends BaseView {
  round: number;
  phase: 'PLAY' | 'TARGET' | 'ROUND_END';
  currentId: string | null;
  players: Flip7Player[];
  deckCount: number;
  /** Carte action en attente d'une cible. */
  pending: { byId: string; special: Flip7Special; targetIds: string[] } | null;
}

export type Flip7Action =
  | { type: 'HIT' }
  | { type: 'STAY' }
  | { type: 'TARGET'; targetId: string }
  | { type: 'NEXT_ROUND' };
