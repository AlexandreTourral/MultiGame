import type { UnoColor } from '@district-noir/shared';

export const UNO_COLORS: { id: UnoColor; label: string }[] = [
  { id: 'red', label: 'Rouge' },
  { id: 'yellow', label: 'Jaune' },
  { id: 'green', label: 'Vert' },
  { id: 'blue', label: 'Bleu' },
];
export const colorLabel = (color: UnoColor): string => UNO_COLORS.find((c) => c.id === color)!.label;
