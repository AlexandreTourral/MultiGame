import type { CSSProperties, ReactNode } from 'react';

const MAX_PER_ROW = 8;

type CardFanProps<C extends { id: number }> = { cards: C[]; children: (card: C) => ReactNode };

/** Main du joueur : une ou deux rangées, dont les cartes se chevauchent quand la place manque. */
export function CardFan<C extends { id: number }>({ cards, children }: CardFanProps<C>) {
  const rowCount = Math.max(1, Math.ceil(cards.length / MAX_PER_ROW));
  const perRow = Math.ceil(cards.length / rowCount);
  const rows = Array.from({ length: rowCount }, (_, i) => cards.slice(i * perRow, (i + 1) * perRow));

  return (
    <div className="tg-fan" data-rows={Math.min(rowCount, 3)}>
      {rows.map((row, i) => (
        <div key={i} className="tg-fan__row" style={{ '--count': Math.max(2, row.length) } as CSSProperties}>
          {row.map((card) => (
            <div key={card.id} className="tg-fan__card">
              {children(card)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
