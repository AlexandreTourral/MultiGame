import type { BaseView } from '../table';

export type RailColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'pink' | 'white' | 'black';
export type RailCard = RailColor | 'loco';

export interface RailCity {
  id: string;
  name: string;
  x: number;
  y: number;
}

export interface RailRoute {
  id: number;
  from: string;
  to: string;
  length: number;
  /** `null` : route grise, n'importe quelle couleur unique convient. */
  color: RailColor | null;
  /** Position dans une double voie : -1 ou 1, 0 si la voie est seule. */
  side: -1 | 0 | 1;
}

export interface RailTicket {
  id: number;
  from: string;
  to: string;
  points: number;
}

export interface RailFinalScore {
  routes: number;
  tickets: { ticket: RailTicket; done: boolean }[];
  longestPath: number;
  longestBonus: number;
  total: number;
}

export interface RailPlayer {
  id: string;
  trains: number;
  cardCount: number;
  ticketCount: number;
  score: number;
  final: RailFinalScore | null;
}

export interface RailView extends BaseView {
  phase: 'TICKETS' | 'PLAY' | 'OVER';
  currentId: string | null;
  players: RailPlayer[];
  /** Propriétaire de chaque route prise. */
  claimed: Record<number, string>;
  faceUp: RailCard[];
  deckCount: number;
  ticketsLeft: number;
  hand: Partial<Record<RailCard, number>>;
  tickets: { ticket: RailTicket; done: boolean }[];
  /** Billets que je dois trier, avec le minimum à garder. */
  offer: { tickets: RailTicket[]; min: number } | null;
  /** Vrai entre la première et la deuxième carte piochée. */
  secondDraw: boolean;
  lastTurn: boolean;
}

export type RailAction =
  | { type: 'KEEP_TICKETS'; ids: number[] }
  | { type: 'DRAW_CARD'; slot: number | null }
  | { type: 'DRAW_TICKETS' }
  | { type: 'CLAIM'; routeId: number; color: RailCard; locos: number }
  | { type: 'PASS' };
