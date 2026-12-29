import type { Flip7Modifier, Flip7Special } from '@district-noir/shared';
import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';
import { SPECIAL_LABELS } from './labels';

const ART = artByName(import.meta.glob<string>('../../assets/flip-7/*.svg', { eager: true, query: '?no-inline', import: 'default' }));
const SPECIAL_ART: Record<Flip7Special, string> = { FREEZE: ART.stop, FLIP3: ART.trois, SECOND: ART.chance };

export function NumberCard({ value, bust }: { value: number; bust?: boolean }) {
  return (
    <CardFrame
      className={bust ? 'flip7-card flip7-card--bust' : 'flip7-card'}
      label={bust ? `Doublon de ${value}` : `Carte ${value}`}
      art={ART[value]}
    >
      <b>{value}</b>
    </CardFrame>
  );
}

export function ModifierCard({ value }: { value: Flip7Modifier }) {
  const text = value === 'x2' ? '×2' : `+${value}`;
  return (
    <CardFrame className="flip7-card flip7-card--modifier" label={`Bonus ${text}`} art={ART.bonus}>
      <b>{text}</b>
    </CardFrame>
  );
}

export function SpecialCard({ special }: { special: Flip7Special }) {
  return (
    <CardFrame className="flip7-card flip7-card--special" label={SPECIAL_LABELS[special]} art={SPECIAL_ART[special]}>
      <i>{SPECIAL_LABELS[special]}</i>
    </CardFrame>
  );
}
