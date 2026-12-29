import type { UnoRules } from '../../unoRules';
import type { BaseView } from '../table';

export type UnoColor = 'red' | 'yellow' | 'green' | 'blue';
export type UnoKind = 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild4' | 'shuffle';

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

/**
 * PLAY : jouer ou piocher. PENALTY : répondre à un +2 ou un +4. SWAP : choisir avec qui échanger sa main.
 * MORE : poser d'autres cartes du même chiffre, ou finir son tour.
 */
export type UnoPhase = 'PLAY' | 'PENALTY' | 'SWAP' | 'MORE' | 'ROUND_END';

export interface UnoView extends BaseView {
  rules: UnoRules;
  round: number;
  phase: UnoPhase;
  currentId: string | null;
  direction: 1 | -1;
  /** `null` : n'importe quelle carte est jouable (un Joker a été retourné au départ). */
  color: UnoColor | null;
  top: UnoCard;
  deckCount: number;
  players: UnoPlayer[];
  hand: UnoCard[];
  /** Cartes que je peux poser maintenant, interceptions comprises. */
  playableIds: number[];
  /** Carte tout juste piochée, la seule encore jouable ce tour-ci. */
  drawnId: number | null;
  canDraw: boolean;
  canPass: boolean;
  penalty: { count: number; canChallenge: boolean } | null;
  /** Joueur à une carte qui n'a pas annoncé « Uno ». */
  exposedId: string | null;
  remainingMs: number | null;
  roundResult: { winnerId: string; points: Record<string, number> } | null;
}

export type UnoAction =
  | { type: 'PLAY'; cardId: number; color?: UnoColor }
  | { type: 'DRAW' }
  | { type: 'PASS' }
  | { type: 'SWAP'; targetId: string }
  | { type: 'SAY_UNO' }
  | { type: 'CATCH_UNO' }
  | { type: 'CHALLENGE' }
  | { type: 'ACCEPT' }
  | { type: 'NEXT_ROUND' };
