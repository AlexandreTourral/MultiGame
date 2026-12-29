import type { BaseView } from '../table';

export type MomoCard =
  | { kind: 'required'; letter: string }
  | { kind: 'forbidden'; letter: string }
  | { kind: 'theme'; themes: string[] }
  | { kind: 'inversion' }
  | { kind: 'flash' };

export interface MomoPlayer {
  id: string;
  collected: number;
  roundsWon: number;
  words: string[];
}

export interface MomoTurnResult {
  /** Cartes ramassées pendant ce tour, par joueur. */
  taken: Record<string, number>;
  reason: string;
  /** Mot fautif, quand quelqu'un s'est trompé. */
  fault: { playerId: string; word: string; why: string } | null;
  /** Un mot de thème peut être contesté : votes par joueur visé. */
  contests: Record<string, string[]>;
  contestable: boolean;
}

export interface MomoView extends BaseView {
  round: number;
  turn: number;
  turnsInRound: number;
  phase: 'SEARCH' | 'GIVE' | 'REVEAL' | 'ROUND_END';
  cards: MomoCard[];
  /** Contraintes une fois les inversions et les annulations appliquées. */
  required: string[];
  forbidden: string[];
  themes: string[];
  /** Cartes laissées au centre par les tours sans réponse. */
  pot: number;
  wordsNeeded: number;
  players: MomoPlayer[];
  giverId: string | null;
  remainingMs: number | null;
  result: MomoTurnResult | null;
  roundWinnerIds: string[];
}

export type MomoAction =
  | { type: 'WORD'; word: string }
  | { type: 'GIVE'; targetId: string }
  | { type: 'CONTEST'; targetId: string }
  | { type: 'NEXT_TURN' }
  | { type: 'NEXT_ROUND' };
