import { trioLinks } from '@district-noir/shared';
import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';

const ART = artByName(import.meta.glob<string>('../../assets/trio/*.svg', { eager: true, query: '?no-inline', import: 'default' }));

type TrioCardProps = {
  /** `null` : face cachée. */
  value: number | null;
  /** Dévoilée ce tour-ci, ou choisie. */
  marked?: boolean;
  /** Affiche les numéros liés du mode piquant. */
  links?: boolean;
  onClick?: () => void;
  label?: string;
};

export function TrioCard({ value, marked, links, onClick, label }: TrioCardProps) {
  return (
    <CardFrame
      key={value}
      className={marked ? 'trio-card trio-card--marked' : 'trio-card'}
      label={label ?? (value === null ? 'Carte cachée' : `Carte ${value}`)}
      art={value === null ? ART.dos : ART[value]}
      onClick={onClick}
      selected={onClick && marked}
    >
      {value !== null && <b>{value}</b>}
      {value !== null && links && trioLinks(value).map((link) => <i key={link}>{link}</i>)}
    </CardFrame>
  );
}
