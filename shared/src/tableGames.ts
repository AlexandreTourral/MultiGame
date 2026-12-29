import type { TableGameId } from './types/table';
import type { Level8Requirement } from './types/games/level8';

export const TABLE_GAMES: Record<TableGameId, { title: string; minPlayers: number; maxPlayers: number }> = {
  skyjo: { title: 'Skyjo', minPlayers: 2, maxPlayers: 6 },
  'level-8': { title: 'Level 8', minPlayers: 2, maxPlayers: 6 },
  'aventuriers-du-rail': { title: 'Les Aventuriers du Rail', minPlayers: 2, maxPlayers: 5 },
  momo: { title: 'Momo', minPlayers: 2, maxPlayers: 6 },
  'flip-7': { title: 'Flip 7', minPlayers: 2, maxPlayers: 6 },
  uno: { title: 'Uno', minPlayers: 2, maxPlayers: 6 },
  trio: { title: 'Trio', minPlayers: 3, maxPlayers: 6 },
  presages: { title: 'Présages', minPlayers: 4, maxPlayers: 6 },
};

export const SKYJO_COLUMNS = 4;
export const SKYJO_END_SCORE = 100;
export const FLIP7_TARGET_SCORE = 200;
export const FLIP7_BONUS = 15;
export const MOMO_ROUNDS_TO_WIN = 3;

/** Combinaisons à poser, du niveau 1 au niveau 8. */
export const LEVELS: Level8Requirement[][] = [
  [{ kind: 'RUN', size: 3 }, { kind: 'RUN', size: 3 }],
  [{ kind: 'SET', size: 2 }, { kind: 'SET', size: 2 }, { kind: 'SET', size: 2 }, { kind: 'SET', size: 2 }],
  [{ kind: 'RUN', size: 3 }, { kind: 'COLOR', size: 4 }],
  [{ kind: 'RUN', size: 6 }, { kind: 'SET', size: 2 }],
  [{ kind: 'RUN', size: 7 }],
  [{ kind: 'SET', size: 2 }, { kind: 'SET', size: 3 }, { kind: 'SET', size: 3 }],
  [{ kind: 'SET', size: 3 }, { kind: 'COLOR', size: 5 }],
  [{ kind: 'SET', size: 2 }, { kind: 'SET', size: 3 }, { kind: 'SET', size: 4 }],
];

export const LEVEL_LABELS = [
  '2 suites de 3',
  '4 paires',
  '1 suite de 3 + 4 cartes d’une couleur',
  '1 suite de 6 + 1 paire',
  '1 suite de 7',
  '1 paire + 2 brelans',
  '1 brelan + 5 cartes d’une couleur',
  '1 paire + 1 brelan + 1 carré',
];
