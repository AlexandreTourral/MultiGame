import type { RailCard } from '@district-noir/shared';

export const RAIL_CARD_STYLES: Record<RailCard, { name: string; fill: string }> = {
  red: { name: 'rouge', fill: '#cf3a3a' },
  orange: { name: 'orange', fill: '#e0822a' },
  yellow: { name: 'jaune', fill: '#eec93f' },
  green: { name: 'vert', fill: '#3f9a4c' },
  blue: { name: 'bleu', fill: '#3478bd' },
  pink: { name: 'rose', fill: '#d973ae' },
  white: { name: 'blanc', fill: '#f4f1e8' },
  black: { name: 'noir', fill: '#33333b' },
  loco: { name: 'locomotive', fill: '#d9d2c0' },
};
export const GREY_ROUTE = '#a9a294';
