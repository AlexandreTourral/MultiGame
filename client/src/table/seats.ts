import type { TableState } from '@district-noir/shared';

const SEAT_COLORS = ['#f2b632', '#4fa8d8', '#e0609a', '#5fbf7a', '#db6b22', '#a78bfa'];

export const seatName = (table: TableState, id: string) =>
  id === table.myId ? 'Toi' : (table.seats.find((s) => s.id === id)?.name ?? '');

export const seatColor = (table: TableState, id: string) =>
  SEAT_COLORS[Math.max(0, table.seats.findIndex((s) => s.id === id)) % SEAT_COLORS.length];

/** Joueurs dans l'ordre du tour, en commençant par celui qui regarde. */
export function fromMySeat<T extends { id: string }>(players: T[], myId: string): T[] {
  const index = players.findIndex((p) => p.id === myId);
  return [...players.slice(index), ...players.slice(0, index)];
}
