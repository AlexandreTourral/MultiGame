import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { Slots } from '../game/tableLayout';

/** Mesure les éléments [data-slot] du plateau : les cartes volantes se placent par-dessus. */
export function useSlots(boardRef: RefObject<HTMLElement | null>, layoutKey: string): Slots | null {
  const [slots, setSlots] = useState<Slots | null>(null);

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const elements = [...board.querySelectorAll<HTMLElement>('[data-slot]')];

    const measure = () => {
      const origin = board.getBoundingClientRect();
      setSlots(
        Object.fromEntries(
          elements.map((el) => {
            const r = el.getBoundingClientRect();
            return [el.dataset.slot!, { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }];
          }),
        ),
      );
    };

    const observer = new ResizeObserver(measure);
    observer.observe(board);
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [boardRef, layoutKey]);

  return slots;
}
