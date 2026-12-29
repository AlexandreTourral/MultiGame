import type { ComponentType } from 'react';
import type { BaseView, TableGameId, TableState } from '@district-noir/shared';

export type BoardProps<View extends BaseView, Action> = {
  table: TableState<View>;
  view: View;
  act: (action: Action) => void;
};

/** Ce qu'un jeu fournit à la page commune des jeux de table. */
export type TableGame = {
  id: TableGameId;
  // Chaque plateau connaît sa propre vue ; la page commune ne fait que la transmettre
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Board: ComponentType<BoardProps<any, any>>;
  Rules: ComponentType;
  Cover: ComponentType;
};
