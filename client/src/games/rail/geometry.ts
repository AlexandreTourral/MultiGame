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

/** Silhouette de la France, en longitudes et latitudes simplifiées, dans le repère de la carte. */
const COAST: [number, number][] = [
  [2.5, 51.1], [1.6, 50.9], [1.5, 50.2], [0.2, 49.7], [0.1, 49.4], [-1.1, 49.35], [-1.3, 49.7], [-1.9, 49.7], [-1.6, 48.7],
  [-2.8, 48.8], [-4.7, 48.6], [-4.4, 48.3], [-4.6, 48.0], [-3.0, 47.55], [-2.2, 47.2], [-1.2, 46.2], [-1.2, 45.2], [-1.4, 44.0],
  [-1.8, 43.4], [-0.6, 42.85], [0.7, 42.7], [1.8, 42.4], [3.1, 42.4], [3.05, 43.1], [4.0, 43.5], [5.0, 43.35], [6.2, 43.05],
  [7.5, 43.75], [7.0, 44.3], [6.9, 45.2], [6.9, 45.95], [6.2, 46.2], [6.9, 47.4], [7.6, 47.55], [8.2, 48.95], [6.3, 49.5],
  [4.9, 49.85], [4.2, 50.0], [3.2, 50.75],
];
const PIXELS_PER_DEGREE = 110;
const LONGITUDE_RATIO = 0.688;
const MARGIN = 30;

export const FRANCE_OUTLINE = COAST.map(([lon, lat]) => {
  const x = (lon + 5.2) * LONGITUDE_RATIO * PIXELS_PER_DEGREE + MARGIN;
  const y = (51.4 - lat) * PIXELS_PER_DEGREE + MARGIN;
  return `${Math.round(x)},${Math.round(y)}`;
}).join(' ');
