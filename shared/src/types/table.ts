/** Jeux joués sur une « table » : salon commun de 2 à 6 joueurs, avec des places tenues par l'ordinateur. */
export type TableGameId = 'skyjo' | 'level-8' | 'aventuriers-du-rail' | 'momo' | 'flip-7' | 'uno' | 'trio' | 'presages';

export type TablePhase = 'LOBBY' | 'PLAYING' | 'OVER';

export interface TableSeat {
  id: string;
  name: string;
  connected: boolean;
  isBot: boolean;
}

/** Ce que chaque joueur reçoit à chaque changement. `view` dépend du jeu et ne contient que ce qu'il a le droit de voir. */
export interface TableState<View = unknown> {
  code: string;
  gameId: TableGameId;
  phase: TablePhase;
  hostId: string;
  myId: string;
  seats: TableSeat[];
  /** Réglages choisis par l'hôte, propres au jeu. `null` s'il n'en a pas. */
  options: unknown;
  view: View | null;
}

/** Champs communs aux vues de tous les jeux. */
export interface BaseView {
  /** Joueurs dont on attend une action. */
  waitingFor: string[];
  /** Dernier événement en toutes lettres, numéroté pour pouvoir le rejouer à l'écran. */
  notice: { id: number; text: string };
  winnerIds: string[];
}

export interface TableServerEvents {
  table_session: (data: { code: string; token: string }) => void;
  table_state: (state: TableState) => void;
  table_closed: (data: { message: string }) => void;
  table_error: (data: { message: string }) => void;
}

export interface TableClientEvents {
  table_create: (data: { gameId: TableGameId; name: string }) => void;
  table_join: (data: { gameId: TableGameId; code: string; name: string }) => void;
  table_resume: (data: { code: string; token: string }) => void;
  table_add_bot: () => void;
  table_remove_bot: (data: { seatId: string }) => void;
  table_options: (options: unknown) => void;
  table_lobby: () => void;
  table_start: () => void;
  table_action: (action: unknown) => void;
  table_leave: () => void;
}
