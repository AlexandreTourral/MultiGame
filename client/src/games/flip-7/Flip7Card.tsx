import type { CSSProperties } from 'react';
import type { Flip7Modifier, Flip7Special } from '@district-noir/shared';
import { SPECIAL_LABELS } from './labels';

export function NumberCard({ value, bust }: { value: number; bust?: boolean }) {
  return (
    <span
      className={bust ? 'tg-card flip7-card flip7-card--bust' : 'tg-card flip7-card'}
      style={{ '--hue': (value * 29 + 350) % 360 } as CSSProperties}
      role="img"
      aria-label={bust ? `Doublon de ${value}` : `Carte ${value}`}
    >
      <b>{value}</b>
    </span>
  );
}

export function ModifierCard({ value }: { value: Flip7Modifier }) {
  const text = value === 'x2' ? '×2' : `+${value}`;
  return (
    <span className="tg-card flip7-card flip7-card--modifier" role="img" aria-label={`Bonus ${text}`}>
      <b>{text}</b>
    </span>
  );
}

export function SpecialCard({ special }: { special: Flip7Special }) {
  return (
    <span className={`tg-card flip7-card flip7-card--${special.toLowerCase()}`} role="img" aria-label={SPECIAL_LABELS[special]}>
      <i>{SPECIAL_LABELS[special]}</i>
    </span>
  );
}
