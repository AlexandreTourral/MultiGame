import type { BaseView } from '../table';

export type Level8Color = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

export interface Level8Card {
  id: number;
  kind: 'number' | 'joker' | 'skip';
  value: number | null;
  color: Level8Color | null;
}

export type Level8GroupKind = 'RUN' | 'SET' | 'COLOR';
export type Level8Requirement = { kind: Level8GroupKind; size: number };

export interface Level8Group {
  kind: Level8GroupKind;
  cards: Level8Card[];
  /** Première valeur d'une suite. */
  start: number | null;
  /** Valeur commune d'une paire, d'un brelan ou d'un carré. */
  value: number | null;
  color: Level8Color | null;
}

export interface Level8Player {
  id: string;
  level: number;
  cardCount: number;
  discardTop: Level8Card | null;
  groups: Level8Group[];
  skipped: boolean;
}

export interface Level8View extends BaseView {
  round: number;
  phase: 'DRAW' | 'PLAY' | 'ROUND_END';
  currentId: string | null;
  players: Level8Player[];
  hand: Level8Card[];
  deckCount: number;
  /** Cartes de ma main qui complètent mon niveau, ou `null` si ce n'est pas possible. */
  layable: number[] | null;
  roundResult: { closerId: string; gains: Record<string, number> } | null;
}

export type Level8Action =
  | { type: 'DRAW_DECK' }
  | { type: 'DRAW_DISCARD'; fromId: string }
  | { type: 'LAY' }
  | { type: 'ADD'; cardId: number; ownerId: string; group: number }
  | { type: 'DISCARD'; cardId: number }
  | { type: 'SKIP'; cardId: number; targetId: string }
  | { type: 'NEXT_ROUND' };
