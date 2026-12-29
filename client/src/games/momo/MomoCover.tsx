import type { MomoCard } from '@district-noir/shared';
import { MomoCardFace } from './MomoCardFace';
import './momo.css';

const CARDS: MomoCard[] = [
  { kind: 'forbidden', letter: 'E' },
  { kind: 'flash' },
  { kind: 'required', letter: 'R' },
  { kind: 'required', letter: 'O' },
];

export function MomoCover() {
  return (
    <div className="cover tg-cover tg-cover--momo" aria-hidden="true">
      {CARDS.map((card, i) => (
        <MomoCardFace key={i} card={card} />
      ))}
    </div>
  );
}
