import { presagesCard } from '@district-noir/shared';
import type { PresagesCard as Card, PresagesTiming } from '@district-noir/shared';
import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';

const ART = artByName(import.meta.glob<string>('../../assets/presages/*.svg', { eager: true, query: '?no-inline', import: 'default' }));

/** Éclair : effet immédiat. Sablier : effet de fin de tour. */
export function TimingIcon({ timing }: { timing: PresagesTiming }) {
  return (
    <svg className="presages-timing" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={timing === 'instant' ? 'M14 1 4 14h6l-2 9L20 9h-7z' : 'M5 2h14v3c0 4-3 5.5-5 7 2 1.5 5 3 5 7v3H5v-3c0-4 3-5.5 5-7-2-1.5-5-3-5-7z'} />
    </svg>
  );
}

/** Les cartes de plusieurs couleurs ont leur propre teinte. */
const effectArt = ({ colors }: Card) => ART[`effet-${colors.length > 1 ? 'every' : colors[0]}`];

/** Verso d'une carte : son effet en toutes lettres. À afficher en grand. */
export function PresagesCardEffect({ value }: { value: number }) {
  const card = presagesCard(value);
  return (
    <CardFrame className="presages-effect" label={`Effet : ${card.text}`} art={effectArt(card)}>
      <strong>{card.name}</strong>
      <span>
        <TimingIcon timing={card.timing} />
        {card.timing === 'instant' ? 'Effet immédiat' : 'En fin de tour'}
      </span>
      <em>{card.text}</em>
    </CardFrame>
  );
}

type PresagesCardProps = {
  value: number;
  onClick?: () => void;
  selected?: boolean;
  dimmed?: boolean;
};

export function PresagesCard({ value, onClick, selected, dimmed }: PresagesCardProps) {
  const { name, timing, text } = presagesCard(value);
  const classes = ['presages-card'];
  if (selected) classes.push('presages-card--selected');
  if (dimmed) classes.push('tg-card--dimmed');
  return (
    <CardFrame className={classes.join(' ')} label={`${name}, ${value}. ${text}`} art={ART[value]} onClick={onClick} selected={selected}>
      <b>{value}</b>
      <TimingIcon timing={timing} />
      <i>{name}</i>
    </CardFrame>
  );
}
