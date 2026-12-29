import { RAIL_ROUTES } from '../../../../shared/src/railMap';
import type { RailRoute } from '../../../../shared/src/types/games/rail';

const otherEnd = (route: RailRoute, city: string) => (route.from === city ? route.to : route.from);
const touches = (route: RailRoute, city: string) => route.from === city || route.to === city;

/** Trajet le moins coûteux entre deux villes, ou `null` s'il n'y en a pas. */
export function cheapestPath(from: string, to: string, cost: (route: RailRoute) => number): RailRoute[] | null {
  const best = new Map<string, { total: number; path: RailRoute[] }>([[from, { total: 0, path: [] }]]);
  const done = new Set<string>();
  for (;;) {
    let city: string | null = null;
    for (const [id, { total }] of best) {
      if (!done.has(id) && (city === null || total < best.get(city)!.total)) city = id;
    }
    if (city === null) return null;
    const here = best.get(city)!;
    if (city === to) return here.path;
    done.add(city);
    for (const route of RAIL_ROUTES) {
      if (!touches(route, city)) continue;
      const total = here.total + cost(route);
      const next = otherEnd(route, city);
      if (Number.isFinite(total) && total < (best.get(next)?.total ?? Infinity)) {
        best.set(next, { total, path: [...here.path, route] });
      }
    }
  }
}

export function connects(routes: RailRoute[], from: string, to: string): boolean {
  const owned = new Set(routes.map((r) => r.id));
  return cheapestPath(from, to, (r) => (owned.has(r.id) ? 0 : Infinity)) !== null;
}

/** Longueur du plus long chemin continu : une ville peut revenir, une route non. */
export function longestPath(routes: RailRoute[]): number {
  const used = new Set<number>();
  const walk = (city: string): number => {
    let best = 0;
    for (const route of routes) {
      if (used.has(route.id) || !touches(route, city)) continue;
      used.add(route.id);
      best = Math.max(best, route.length + walk(otherEnd(route, city)));
      used.delete(route.id);
    }
    return best;
  };
  return Math.max(0, ...[...new Set(routes.flatMap((r) => [r.from, r.to]))].map(walk));
}
