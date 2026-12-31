export type SoutienType = 'INFORMATEUR' | 'PICKPOCKET' | 'SBIRE' | 'CAID';
export type CardType = 'SOUTIEN' | 'ALLIANCE' | 'TRAHISON' | 'VILLE';

export interface Card {
  id: string;
  type: CardType;
  soutienType?: SoutienType;
  pointValue?: number;
  /** Cartes VILLE (« Quartier » à l'écran) uniquement : laquelle des 3 parties du panorama. */
  variant?: 1 | 2 | 3;
}
