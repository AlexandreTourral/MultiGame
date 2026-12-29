import { lazy } from 'react';
import type { TableGame } from '../table/types';

/** Le code d'un jeu n'est chargé qu'à l'ouverture de sa page. */
const page = (load: () => Promise<{ default: TableGame }>) =>
  lazy(async () => {
    const [{ default: TableApp }, { default: game }] = await Promise.all([import('../table/TableApp'), load()]);
    return { default: () => <TableApp game={game} /> };
  });

export const TABLE_ROUTES = [
  { path: '/skyjo', Page: page(() => import('./skyjo')) },
  { path: '/level-8', Page: page(() => import('./level-8')) },
  { path: '/aventuriers-du-rail', Page: page(() => import('./rail')) },
  { path: '/momo', Page: page(() => import('./momo')) },
  { path: '/flip-7', Page: page(() => import('./flip-7')) },
  { path: '/uno', Page: page(() => import('./uno')) },
  { path: '/trio', Page: page(() => import('./trio')) },
  { path: '/presages', Page: page(() => import('./presages')) },
];
