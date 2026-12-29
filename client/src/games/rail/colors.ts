import type { RailCard } from '@district-noir/shared';

export const RAIL_CARD_STYLES: Record<RailCard, { name: string; fill: string; ink: string }> = {
  red: { name: 'rouge', fill: '#cf3a3a', ink: '#fff' },
  orange: { name: 'orange', fill: '#e0822a', ink: '#1d1b16' },
  yellow: { name: 'jaune', fill: '#eec93f', ink: '#1d1b16' },
  green: { name: 'vert', fill: '#4a9c4e', ink: '#fff' },
  blue: { name: 'bleu', fill: '#3478bd', ink: '#fff' },
  pink: { name: 'rose', fill: '#d973ae', ink: '#1d1b16' },
  white: { name: 'blanc', fill: '#f4f1e8', ink: '#1d1b16' },
  black: { name: 'noir', fill: '#33333b', ink: '#fff' },
  loco: { name: 'locomotive', fill: '#d9d2c0', ink: '#1d1b16' },
};
export const GREY_ROUTE = '#a9a294';
