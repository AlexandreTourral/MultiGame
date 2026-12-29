import type { Card, SoutienType } from './card';

export type PlayerId = string;
/** Face du jeton CAMP. Chaque joueur en a une, le lancer désigne celui qui commence. */
export type Camp = 'BLANC' | 'NOIR';
export type GamePhase = 'WAITING' | 'PLAYING' | 'GAME_OVER';

export interface SoutienScore {
  type: SoutienType;
  value: number;
  counts: [number, number];
  winner: 0 | 1 | null;
}

export interface FinalScore {
  soutienScores: SoutienScore[];
  serieBonus: number;
  alliancePoints: number;
  trahisonPoints: number;
  total: number;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  camp: Camp;
  hand: Card[];
  collected: Card[];
  hasTakenThisRound: boolean;
  actionsRemainingThisRound: number;
  score: number;
  finalScore?: FinalScore;
}

export interface GameState {
  /** Change à chaque partie, revanche comprise. */
  gameId: string;
  roomId: string;
  phase: GamePhase;
  players: [PlayerState, PlayerState] | [];
  /** Face sur laquelle le jeton est tombé au début de la partie. */
  tossResult: Camp;
  /** Joueur qui a commencé la manche en cours. */
  roundStarterId: PlayerId;
  currentPlayerId: PlayerId | null;
  line: Card[];
  deck: Card[];
  removedCards: Card[];
  round: number;
  maxRounds: number;
  lastAction: string | null;
  winner: PlayerId | null;
  instantWin: boolean;
}

export interface PublicPlayerState {
  id: PlayerId;
  name: string;
  camp: Camp;
  handCount: number;
  collected: Card[];
  hasTakenThisRound: boolean;
  actionsRemainingThisRound: number;
  score: number;
  finalScore?: FinalScore;
}

export interface PublicGameState {
  gameId: string;
  roomId: string;
  phase: GamePhase;
  players: [PublicPlayerState, PublicPlayerState] | [];
  /** Face sur laquelle le jeton est tombé au début de la partie. */
  tossResult: Camp;
  /** Joueur qui a commencé la manche en cours. */
  roundStarterId: PlayerId;
  currentPlayerId: PlayerId | null;
  line: Card[];
  deckCount: number;
  round: number;
  maxRounds: number;
  lastAction: string | null;
  winner: PlayerId | null;
  instantWin: boolean;
  myHand: Card[];
}
