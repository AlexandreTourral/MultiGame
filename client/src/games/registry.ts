import type { ComponentType } from 'react';
import type { TableGameId } from '@district-noir/shared';
import { TABLE_GAMES } from '@district-noir/shared';
import { DistrictNoirCover } from './district-noir/Cover';
import { Flip7Cover } from './flip-7/Flip7Cover';
import { Level8Cover } from './level-8/Level8Cover';
import { MomoCover } from './momo/MomoCover';
import { RailCover } from './rail/RailCover';
import { SkyjoCover } from './skyjo/SkyjoCover';
import { PresagesCover } from './presages/PresagesCover';
import { TrioCover } from './trio/TrioCover';
import { UnoCover } from './uno/UnoCover';

export type GameEntry = {
  id: string;
  title: string;
  subtitle: string;
  path: string;
  available: boolean;
  tags?: string[];
  /** Illustration affichée derrière le titre dans la bibliothèque. */
  Cover?: ComponentType;
};

/** Jeu joué sur une table commune : son titre et son nombre de joueurs viennent des règles partagées. */
function tableGame(id: TableGameId, pitch: string, tag: string, Cover: ComponentType): GameEntry {
  const { title, minPlayers, maxPlayers } = TABLE_GAMES[id];
  return {
    id,
    title,
    subtitle: `${pitch} De ${minPlayers} à ${maxPlayers} joueurs.`,
    path: `/${id}`,
    available: true,
    tags: ['multijoueur', tag],
    Cover,
  };
}

export const GAMES: GameEntry[] = [
  {
    id: 'district-noir',
    title: 'District Noir',
    subtitle: 'Jeu de cartes en ligne à 2 joueurs',
    path: '/district-noir',
    available: true,
    tags: ['multijoueur', 'cartes'],
    Cover: DistrictNoirCover,
  },
  tableGame('skyjo', 'Échange tes cartes et garde le plus petit score.', 'cartes', SkyjoCover),
  tableGame('level-8', 'Pose les 8 combinaisons avant les autres.', 'cartes', Level8Cover),
  tableGame('aventuriers-du-rail', 'Relie les grandes villes d’Europe en train.', 'plateau', RailCover),
  tableGame('momo', 'Trouve un mot plus vite que les autres.', 'mots', MomoCover),
  tableGame('flip-7', 'Encore une carte, ou tu t’arrêtes ?', 'cartes', Flip7Cover),
  tableGame('uno', 'Vide ta main, et n’oublie pas de l’annoncer.', 'cartes', UnoCover),
  tableGame('trio', 'Retrouve trois cartes identiques chez les autres.', 'mémoire', TrioCover),
  tableGame('presages', 'Défausse tes arcanes, en équipe.', 'équipes', PresagesCover),
];
