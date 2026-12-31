import type { BaseView } from '../table';

export interface TrioCard {
  /** `null` : face cachée pour le joueur qui regarde. */
  value: number | null;
  /** Dévoilée à toute la table pendant ce tour. */
  up: boolean;
}

export interface TrioPlayer {
  id: string;
  /** Main rangée de la plus petite à la plus grande carte. */
  cards: TrioCard[];
  trios: number[];
  /** Les joueurs de la même équipe partagent leurs trios. */
  team: number;
}

export interface TrioRules {
  mode: 'simple' | 'spicy';
  /** Équipes de deux, à 4 ou 6 joueurs. */
  teams: boolean;
}

export interface TrioView extends BaseView {
  /** `SWAP` : échange secret entre partenaires. `SHOW` : on regarde les cartes avant qu'elles repartent. */
  phase: 'SWAP' | 'PLAY' | 'SHOW';
  /** Règles appliquées à cette partie. */
  rules: TrioRules;
  currentId: string;
  players: TrioPlayer[];
  /** Cartes du centre ; `null` là où la carte a été gagnée. */
  middle: (TrioCard | null)[];
  /** Numéros dévoilés ce tour-ci, dans l'ordre. */
  revealed: number[];
}

export type TrioAction =
  | { type: 'REVEAL'; targetId: string; end: 'LOW' | 'HIGH' }
  | { type: 'REVEAL_MIDDLE'; slot: number }
  /** `index` : carte de ma main proposée à mon partenaire, ou `null` pour ne rien échanger. */
  | { type: 'SWAP'; index: number | null };
