import type { Level8Card, Level8Color } from '@district-noir/shared';
import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';

const ART = artByName(import.meta.glob<string>('../../assets/level-8/*.svg', { eager: true, query: '?no-inline', import: 'default' }));

const COLOR_NAMES: Record<Level8Color, string> = {
  red: 'rouge',
  orange: 'orange',
  yellow: 'jaune',
  green: 'vert',
  blue: 'bleu',
  purple: 'violet',
};

function describe(card: Level8Card): { label: string; art: string } {
  if (card.kind === 'joker') return { label: 'Joker', art: ART.joker };
  if (card.kind === 'skip') return { label: 'Carte Passe', art: ART.passe };
  return { label: `${card.value} ${COLOR_NAMES[card.color!]}`, art: ART[card.color!] };
}

type Level8FaceProps = { card: Level8Card; selected?: boolean; marked?: boolean; onClick?: () => void };

export function Level8Face({ card, selected, marked, onClick }: Level8FaceProps) {
  const { label, art } = describe(card);
  const className = `l8-card${selected ? ' l8-card--selected' : ''}${marked ? ' l8-card--marked' : ''}`;
  return (
    <CardFrame className={className} label={label} art={art} onClick={onClick} selected={selected}>
      {card.kind === 'number' ? <b>{card.value}</b> : <i>{card.kind === 'joker' ? 'Joker' : 'Passe'}</i>}
    </CardFrame>
  );
}
