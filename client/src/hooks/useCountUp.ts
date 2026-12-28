import { useEffect, useState } from 'react';
import { useMediaQuery } from './useMediaQuery';

/** Parcourt les étapes une à une, puis reste sur la dernière. */
export function useCountUp(steps: number[], stepMs: number): number {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [index, setIndex] = useState(0);
  const last = steps.length - 1;

  useEffect(() => {
    if (index >= last) return;
    const timer = setTimeout(() => setIndex(index + 1), stepMs);
    return () => clearTimeout(timer);
  }, [index, last, stepMs]);

  return steps[reducedMotion ? last : Math.min(index, last)];
}
