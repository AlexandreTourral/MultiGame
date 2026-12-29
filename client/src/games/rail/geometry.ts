import type { RailCity, RailRoute } from '@district-noir/shared';
import { RAIL_CITIES } from '@district-noir/shared';

const CITY_GAP = 15;
const TRACK_OFFSET = 9;
const CAR_GAP = 4;

const CITY_BY_ID = new Map(RAIL_CITIES.map((c) => [c.id, c]));
export const cityById = (id: string): RailCity => CITY_BY_ID.get(id)!;

/** Emplacements de wagons d'une route : centre, longueur et angle de chacun. */
export function routeCars(route: RailRoute) {
  const a = cityById(route.from);
  const b = cityById(route.to);
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / distance;
  const uy = (b.y - a.y) / distance;
  const step = (distance - 2 * CITY_GAP) / route.length;
  const shift = route.side * TRACK_OFFSET;
  const angle = (Math.atan2(uy, ux) * 180) / Math.PI;
  return Array.from({ length: route.length }, (_, i) => {
    const along = CITY_GAP + step * (i + 0.5);
    return { x: a.x + ux * along - uy * shift, y: a.y + uy * along + ux * shift, width: step - CAR_GAP, angle };
  });
}
