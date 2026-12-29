import type { UnoCard } from '@district-noir/shared';
import { UnoCardFace } from './UnoCardFace';
import './uno.css';

const CARDS: UnoCard[] = [
  { id: 1, kind: 'number', color: 'blue', value: 4 },
  { id: 2, kind: 'reverse', color: 'green', value: null },
  { id: 3, kind: 'draw2', color: 'yellow', value: null },
  { id: 4, kind: 'number', color: 'red', value: 7 },
];

export function UnoCover() {
  return (
    <div className="cover tg-cover tg-cover--uno" aria-hidden="true">
      {CARDS.map((card) => (
        <UnoCardFace key={card.id} card={card} />
      ))}
    </div>
  );
}
