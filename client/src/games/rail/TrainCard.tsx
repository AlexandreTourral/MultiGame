import type { RailCard } from '@district-noir/shared';
import { RAIL_CARD_STYLES } from './colors';

const CAR = 'M6 14h48v18H6zM10 18v7h8v-7zM22 18v7h8v-7zM34 18v7h8v-7zM46 18v7h4v-7z';
const LOCO = 'M6 12h16v-4h-4V5h14v3h-4v6h14V8h5v6h5l4 9v9H6zM10 16v7h9v-7z';

type TrainCardProps = { card: RailCard; count?: number; onClick?: () => void };

export function TrainCard({ card, count, onClick }: TrainCardProps) {
  const { name, ink } = RAIL_CARD_STYLES[card];
  const label = card === 'loco' ? 'Locomotive (joker)' : `Wagon ${name}`;
  const className = `rail-card rail-card--${card}`;
  const face = (
    <>
      <svg viewBox="0 0 60 40" aria-hidden="true">
        <g fill={ink} fillRule="evenodd">
          <path d={card === 'loco' ? LOCO : CAR} />
          <circle cx="16" cy="34" r="4" />
          <circle cx="44" cy="34" r="4" />
        </g>
      </svg>
      {count !== undefined && <b style={{ color: ink }}>{count}</b>}
    </>
  );
  return onClick ? (
    <button type="button" className={className} onClick={onClick} aria-label={label}>
      {face}
    </button>
  ) : (
    <span className={className} role="img" aria-label={count === undefined ? label : `${count} × ${label}`}>
      {face}
    </span>
  );
}
