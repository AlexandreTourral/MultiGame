import type { RailRoute } from '@district-noir/shared';
import { RAIL_CITIES, RAIL_MAP_SIZE, RAIL_ROUTES } from '@district-noir/shared';
import { GREY_ROUTE, RAIL_CARD_STYLES } from './colors';
import { EuropeBackdrop } from './EuropeBackdrop';
import { cityById, routeCars } from './geometry';

const CARS = new Map(RAIL_ROUTES.map((route) => [route.id, routeCars(route)]));
const CAR_HEIGHT = 13;
/** Villes dont le nom passe en dessous, pour ne pas toucher celui d'à côté. */
const LABELS_BELOW = new Set(['helsinki', 'seville', 'athenes', 'naples']);
/** Un train posé déborde de sa voie, pour se voir d'un coup d'œil. */
const TRAIN_HEIGHT = 20;

type RailMapProps = {
  claimed: Record<number, string>;
  colorOf: (playerId: string) => string;
  /** Villes de mes billets encore à relier. */
  goals: Set<string>;
  selectedId: number | null;
  onSelect: (route: RailRoute) => void;
};

export function RailMap({ claimed, colorOf, goals, selectedId, onSelect }: RailMapProps) {
  return (
    <svg className="rail-map" viewBox={`0 0 ${RAIL_MAP_SIZE.width} ${RAIL_MAP_SIZE.height}`} role="group" aria-label="Carte des routes">
      <EuropeBackdrop />
      {RAIL_ROUTES.map((route) => {
        const owner = claimed[route.id];
        const from = cityById(route.from);
        const to = cityById(route.to);
        const cars = CARS.get(route.id)!;
        const first = cars[0];
        const last = cars[cars.length - 1];
        const height = owner ? TRAIN_HEIGHT : CAR_HEIGHT;
        const label = `${from.name} – ${to.name}, ${route.length} wagons, ${route.color ? RAIL_CARD_STYLES[route.color].name : 'couleur au choix'}`;
        return (
          <g
            key={route.id}
            className={`rail-route${owner ? ' rail-route--claimed' : ''}${selectedId === route.id ? ' rail-route--selected' : ''}`}
            role={owner ? undefined : 'button'}
            aria-label={label}
            onClick={owner ? undefined : () => onSelect(route)}
          >
            {cars.map((car, i) => (
              <g key={i} transform={`translate(${car.x} ${car.y}) rotate(${car.angle})`}>
                <rect
                  className="rail-route__car"
                  x={-car.width / 2}
                  y={-height / 2}
                  width={car.width}
                  height={height}
                  rx="4"
                  fill={owner ? colorOf(owner) : route.color ? RAIL_CARD_STYLES[route.color].fill : GREY_ROUTE}
                />
                <rect className="rail-route__shine" x={-car.width / 2 + 4} y={-height / 4} width={car.width - 8} height="3" rx="1.5" />
              </g>
            ))}
            {!owner && <line className="rail-route__hit" x1={first.x} y1={first.y} x2={last.x} y2={last.y} />}
          </g>
        );
      })}
      {RAIL_CITIES.map((city) => (
        <g key={city.id} className={goals.has(city.id) ? 'rail-city rail-city--goal' : 'rail-city'}>
          <circle cx={city.x} cy={city.y} r={goals.has(city.id) ? 14 : 10} />
          <text x={city.x} y={LABELS_BELOW.has(city.id) ? city.y + 38 : city.y - 17}>
            {city.name}
          </text>
        </g>
      ))}
    </svg>
  );
}
