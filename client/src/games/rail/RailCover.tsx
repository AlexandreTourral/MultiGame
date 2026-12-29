import { RAIL_CITIES, RAIL_MAP_SIZE, RAIL_ROUTES } from '@district-noir/shared';
import { RAIL_CARD_STYLES } from './colors';
import { FRANCE_OUTLINE, routeCars } from './geometry';
import './rail.css';

export function RailCover() {
  return (
    <div className="cover tg-cover--rail" aria-hidden="true">
      <svg viewBox={`0 0 ${RAIL_MAP_SIZE.width} ${RAIL_MAP_SIZE.height}`}>
        <polygon className="rail-map__land" points={FRANCE_OUTLINE} />
        {RAIL_ROUTES.filter((r) => r.color && r.side !== 1).map((route) =>
          routeCars(route).map((car, i) => (
            <rect
              key={`${route.id}-${i}`}
              x={-car.width / 2}
              y={-9}
              width={car.width}
              height={18}
              rx="4"
              fill={RAIL_CARD_STYLES[route.color!].fill}
              transform={`translate(${car.x} ${car.y}) rotate(${car.angle})`}
            />
          )),
        )}
        {RAIL_CITIES.map((city) => (
          <circle key={city.id} cx={city.x} cy={city.y} r="13" fill="#f6eedb" stroke="#2a2118" strokeWidth="5" />
        ))}
      </svg>
    </div>
  );
}
