import type { BaseView } from '../table';

export type PresagesColor = 'green' | 'yellow' | 'red' | 'blue';

/** Effet immédiat (éclair) ou résolu quand tout le monde a joué (sablier). */
export type PresagesTiming = 'instant' | 'end';

export type PresagesEffect =
  | { kind: 'DISCARD_HIGHEST'; color: PresagesColor }
  | { kind: 'DISCARD_LOWEST'; color?: PresagesColor }
  | { kind: 'DISCARD_ALL'; color: PresagesColor }
  | { kind: 'LEAVES_WITH'; color: PresagesColor }
  | { kind: 'LEAVES_WITH_ABSOLUTE' }
  | { kind: 'LEAVES_IF_ALONE' }
  | { kind: 'LEAVES_IF_LOWEST' }
  | { kind: 'LEAVES_IF_HIGHEST_OF_COLOR' }
  | { kind: 'STAYS' }
  | { kind: 'LOWEST_WINS' }
  | { kind: 'HIGHEST_CANNOT_WIN' }
  | { kind: 'LEFT_STARTS' }
  | { kind: 'EXTRA_DISCARD' }
  | { kind: 'LAW' }
  | { kind: 'SHOW' }
  | { kind: 'TRADE_HANDS' }
  | { kind: 'TRADE_WITH_PLAYED' }
  | { kind: 'SWAP_PLACES' }
  | { kind: 'TAKE_BACK' }
  | { kind: 'PASS_ON' };

export interface PresagesCard {
  value: number;
  name: string;
  colors: PresagesColor[];
  timing: PresagesTiming;
  effect: PresagesEffect;
  text: string;
}

/** Ce qu'on attend d'un joueur. Les cartes sont désignées par leur valeur, unique dans le paquet. */
export type PresagesStep =
  | 'PLAY'
  /** Jouer une carte tout de suite, forcé par la carte d'un autre. */
  | 'FORCED'
  | 'LAW'
  | 'TRADE_HANDS'
  /** Rendre une carte à celui qui vient d'en donner une. */
  | 'GIVE_BACK'
  | 'SHOW'
  /** Montrer une carte à celui qui le demande. */
  | 'SHOW_BACK'
  | 'TRADE_WITH_PLAYED'
  | 'SWAP_PLACES'
  | 'TAKE_BACK'
  | 'PASS_ON'
  | 'EXTRA_DISCARD';

export interface PresagesPending {
  byId: string;
  step: PresagesStep;
  /** Joueurs qu'on peut désigner. */
  targetIds: string[];
  /** Cartes de sa main qu'on peut choisir. Vide pour les autres joueurs. */
  cards: number[];
}

export interface PresagesPlayer {
  id: string;
  team: number;
  /** L'Absolu reçu au début, qui a formé les équipes. */
  absolute: number;
  cardCount: number;
  wins: number;
}

export interface PresagesPlayed {
  /** Joueur devant qui la carte est posée : elle lui revient si elle n'est pas défaussée. */
  ownerId: string;
  value: number;
  fate: 'DISCARDED' | 'RETURNS' | null;
}

export interface PresagesView extends BaseView {
  round: number;
  phase: 'PLAY' | 'TRICK_END' | 'ROUND_END';
  players: PresagesPlayer[];
  hand: number[];
  /** Cartes du tour, dans l'ordre où elles ont été posées. */
  played: PresagesPlayed[];
  pending: PresagesPending | null;
  law: 'LOWER' | 'HIGHER' | null;
  trickWinnerId: string | null;
  /** Carte montrée ce tour-ci entre moi et un autre joueur. */
  shown: { byId: string; toId: string; value: number } | null;
}

export type PresagesAction =
  | { type: 'PLAY'; value: number }
  | { type: 'LAW'; law: 'LOWER' | 'HIGHER' }
  /** Réponse à un effet : un joueur, une carte de sa main, ou les deux. */
  | { type: 'CHOOSE'; targetId?: string; value?: number }
  | { type: 'NEXT_ROUND' };
