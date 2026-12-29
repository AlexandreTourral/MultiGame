import type { ComponentType } from 'react';
import type { BaseView, TableGameId, TableState } from '@district-noir/shared';

export type BoardProps<View extends BaseView, Action> = {
  table: TableState<View>;
  view: View;
  act: (action: Action) => void;
};

export type SettingsProps = {
  options: unknown;
  /** Absent pour les invités : ils voient les réglages sans pouvoir les changer. */
  onChange?: (options: unknown) => void;
};

/** Ce qu'un jeu fournit à la page commune des jeux de table. */
export type TableGame = {
  id: TableGameId;
  // Chaque plateau connaît sa propre vue ; la page commune ne fait que la transmettre
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Board: ComponentType<BoardProps<any, any>>;
  /** `options` : réglages de la partie en cours. */
  Rules: ComponentType<{ options?: unknown }>;
  /** Réglages proposés dans le salon, pour les jeux qui en ont. */
  Settings?: ComponentType<SettingsProps>;
  Cover: ComponentType;
};
