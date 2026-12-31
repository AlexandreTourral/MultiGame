import type { Card, SoutienType } from '@district-noir/shared';
import { SOUTIEN_LABELS, SOUTIEN_VALUES } from '@district-noir/shared';
import alliance2 from '../assets/cards/alliance-2.svg';
import alliance3 from '../assets/cards/alliance-3.svg';
import alliance4 from '../assets/cards/alliance-4.svg';
import caid from '../assets/cards/caid.svg';
import informateur from '../assets/cards/informateur.svg';
import pickpocket from '../assets/cards/pickpocket.svg';
import sbire from '../assets/cards/sbire.svg';
import trahison1 from '../assets/cards/trahison-1.svg';
import trahison2 from '../assets/cards/trahison-2.svg';
import trahison3 from '../assets/cards/trahison-3.svg';
import ville from '../assets/cards/ville.svg';

export const SOUTIEN_ORDER: SoutienType[] = ['INFORMATEUR', 'PICKPOCKET', 'SBIRE', 'CAID'];

const SOUTIEN_ART: Record<SoutienType, string> = {
  INFORMATEUR: informateur,
  PICKPOCKET: pickpocket,
  SBIRE: sbire,
  CAID: caid,
};
const ALLIANCE_ART: Record<number, string> = { 2: alliance2, 3: alliance3, 4: alliance4 };
const TRAHISON_ART: Record<number, string> = { 1: trahison1, 2: trahison2, 3: trahison3 };

export type CardFace = {
  /** Suffixe de classe CSS qui porte les couleurs de la famille. */
  family: string;
  label: string;
  value: string;
  art: string;
};

/** « +3 », « −2 » ou « 0 ». */
export function signed(points: number): string {
  if (points === 0) return '0';
  return points > 0 ? `+${points}` : `\u2212${-points}`;
}

export function cardFace(card: Card): CardFace {
  const points = card.pointValue ?? 0;
  switch (card.type) {
    case 'SOUTIEN': {
      const type = card.soutienType!;
      return {
        family: type.toLowerCase(),
        label: SOUTIEN_LABELS[type],
        value: String(SOUTIEN_VALUES[type]),
        art: SOUTIEN_ART[type],
      };
    }
    case 'ALLIANCE':
      return { family: 'alliance', label: 'Alliance', value: signed(points), art: ALLIANCE_ART[points] ?? alliance2 };
    case 'TRAHISON':
      return { family: 'trahison', label: 'Trahison', value: signed(points), art: TRAHISON_ART[-points] ?? trahison1 };
    case 'VILLE':
      return { family: 'ville', label: `Quartier ${card.variant ?? 1} sur 3`, value: '', art: ville };
  }
}

/** Rang d'une famille à l'affichage, dans le même ordre que le tableau des points. */
function familyRank(card: Card): number {
  if (card.type === 'SOUTIEN') return SOUTIEN_ORDER.indexOf(card.soutienType!);
  return SOUTIEN_ORDER.length + ['ALLIANCE', 'TRAHISON', 'VILLE'].indexOf(card.type);
}

/** Cartes regroupées par famille, puis par force ou par numéro de Quartier. */
export function sortCards(cards: Card[]): Card[] {
  const strength = (card: Card) => Math.abs(card.pointValue ?? card.variant ?? 0);
  return [...cards].sort((a, b) => familyRank(a) - familyRank(b) || strength(a) - strength(b));
}

/** Nom lu à l'écran, ex. « Trahison −2 ». */
export function cardName(card: Card): string {
  const { label, value } = cardFace(card);
  return card.type === 'ALLIANCE' || card.type === 'TRAHISON' ? `${label} ${value}` : label;
}
