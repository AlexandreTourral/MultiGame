import { RAIL_MAP_SIZE } from '@district-noir/shared';
import { EuropeBackdrop } from './EuropeBackdrop';
import { TrainCard } from './TrainCard';
import './rail.css';

export function RailCover() {
  return (
    <div className="cover tg-cover--rail" aria-hidden="true">
      <svg viewBox={`0 0 ${RAIL_MAP_SIZE.width} ${RAIL_MAP_SIZE.height}`}>
        <EuropeBackdrop />
      </svg>
      <TrainCard card="blue" />
      <TrainCard card="loco" />
    </div>
  );
}
