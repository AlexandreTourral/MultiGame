import type { BaseView } from '../table';

export type UnoColor = 'red' | 'yellow' | 'green' | 'blue';
export type UnoKind = 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4';

export interface UnoCard {
  id: number;
  kind: UnoKind;
  color: UnoColor | null;
  value: number | null;
}

export interface UnoPlayer {
  id: string;
  cardCount: number;
  score: number;
  saidUno: boolean;
}

export interface UnoView extends BaseView {
  round: number;
  phase: 'PLAY' | 'CHALLENGE' | 'ROUND_END';
  currentId: string | null;
  direction: 1 | -1;
  /** `null` : n'importe quelle carte est jouable (un Joker a été retourné au départ). */
  color: UnoColor | null;
  top: UnoCard;
  deckCount: number;
  players: UnoPlayer[];
  hand: UnoCard[];
  playableIds: number[];
  /** Carte tout juste piochée, la seule encore jouable ce tour-ci. */
  drawnId: number | null;
  /** Joueur à une carte qui n'a pas annoncé « Uno ». */
  exposedId: string | null;
  roundResult: { winnerId: string; points: number } | null;
}

export type UnoAction =
  | { type: 'PLAY'; cardId: number; color?: UnoColor }
  | { type: 'DRAW' }
  | { type: 'PASS' }
  | { type: 'SAY_UNO' }
  | { type: 'CATCH_UNO' }
  | { type: 'CHALLENGE' }
  | { type: 'ACCEPT' }
  | { type: 'NEXT_ROUND' };
