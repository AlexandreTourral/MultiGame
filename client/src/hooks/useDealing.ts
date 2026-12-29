import { useEffect, useState } from 'react';
import { useMediaQuery } from './useMediaQuery';

/** Vrai pendant la distribution d'une manche, tant que les cartes ne sont pas toutes retournées. */
export function useDealing(round: number, durationMs: number): boolean {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [readyRound, setReadyRound] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setReadyRound(round), durationMs);
    return () => clearTimeout(timer);
  }, [round, durationMs]);

  return !reducedMotion && readyRound !== round;
}
