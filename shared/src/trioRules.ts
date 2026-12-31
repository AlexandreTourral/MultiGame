import type { TrioRules } from './types/games/trio';

export const TRIO_MAX_VALUE = 12;
export const TRIO_TO_WIN = 3;
/** Le trio de 7 gagne la partie à lui seul. */
export const TRIO_LUCKY = 7;

export const TRIO_MODES: { id: TrioRules['mode']; label: string; goal: string }[] = [
  { id: 'simple', label: 'Simple', goal: '3 trios, ou le trio de 7' },
  { id: 'spicy', label: 'Piquant', goal: '2 trios liés, ou le trio de 7' },
];

export function readTrioRules(raw: unknown): TrioRules {
  const given = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  return { mode: given.mode === 'spicy' ? 'spicy' : 'simple', teams: given.teams === true };
}

/** Numéros liés dans le mode piquant : leur somme ou leur différence fait 7. */
export function trioLinks(value: number): number[] {
  return [TRIO_LUCKY - value, value - TRIO_LUCKY, value + TRIO_LUCKY]
    .filter((v) => v >= 1 && v <= TRIO_MAX_VALUE)
    .sort((a, b) => a - b);
}

export function trioWins(trios: number[], mode: TrioRules['mode']): boolean {
  if (trios.includes(TRIO_LUCKY)) return true;
  if (mode === 'simple') return trios.length >= TRIO_TO_WIN;
  return trios.some((a) => trioLinks(a).some((b) => trios.includes(b)));
}
