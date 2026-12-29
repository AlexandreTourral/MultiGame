import type { Level8Card } from '@district-noir/shared';
import { Level8Face } from './Level8Face';
import './level8.css';

const CARDS: Level8Card[] = [
  { id: 1, kind: 'number', value: 6, color: 'purple' },
  { id: 2, kind: 'number', value: 7, color: 'blue' },
  { id: 3, kind: 'joker', value: null, color: null },
  { id: 4, kind: 'number', value: 8, color: 'orange' },
];

export function Level8Cover() {
  return (
    <div className="cover tg-cover tg-cover--level8" aria-hidden="true">
      {CARDS.map((card) => (
        <Level8Face key={card.id} card={card} />
      ))}
    </div>
  );
}
