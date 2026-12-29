import type { RailCard } from '@district-noir/shared';
import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';
import { RAIL_CARD_STYLES } from './colors';

const ART = artByName(import.meta.glob<string>('../../assets/rail/*.svg', { eager: true, query: '?no-inline', import: 'default' }));

type TrainCardProps = { card: RailCard; count?: number; onClick?: () => void };

export function TrainCard({ card, count, onClick }: TrainCardProps) {
  const label = card === 'loco' ? 'Locomotive (joker)' : `Wagon ${RAIL_CARD_STYLES[card].name}`;
  return (
    <CardFrame className="rail-card" label={count === undefined ? label : `${count} × ${label}`} art={ART[card]} onClick={onClick}>
      {count !== undefined && <b>{count}</b>}
    </CardFrame>
  );
}

/** Pioche de wagons, face cachée. */
export function TrainDeck({ onClick }: { onClick?: () => void }) {
  return <CardFrame className="rail-card rail-deck" label={onClick ? 'Piocher un wagon' : 'Pioche de wagons'} art={ART.dos} onClick={onClick} />;
}
