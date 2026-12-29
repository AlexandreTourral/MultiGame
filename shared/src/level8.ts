import type { Level8Card, Level8Group } from './types/games/level8';

export const LEVEL8_MAX_VALUE = 15;

/** Groupe obtenu en ajoutant la carte, ou `null` si elle ne va pas. */
export function extendGroup(group: Level8Group, card: Level8Card): Level8Group | null {
  const joker = card.kind === 'joker';
  if (card.kind === 'skip') return null;
  if (group.kind === 'SET') return joker || card.value === group.value ? { ...group, cards: [...group.cards, card] } : null;
  if (group.kind === 'COLOR') return joker || card.color === group.color ? { ...group, cards: [...group.cards, card] } : null;
  const start = group.start!;
  const end = start + group.cards.length - 1;
  if (end < LEVEL8_MAX_VALUE && (joker || card.value === end + 1)) return { ...group, cards: [...group.cards, card] };
  if (start > 1 && (joker || card.value === start - 1)) return { ...group, start: start - 1, cards: [card, ...group.cards] };
  return null;
}
