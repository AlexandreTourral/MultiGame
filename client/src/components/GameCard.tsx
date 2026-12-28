import type { Card } from '@district-noir/shared';
import back from '../assets/cards/dos.svg';
import { cardFace } from '../game/cards';

/** Une carte. Sans `card`, on affiche le dos. La taille vient du conteneur. */
export function GameCard({ card }: { card: Card | null }) {
  if (!card) {
    return (
      <div className="card">
        <img className="card__art" src={back} alt="Carte cachée" draggable={false} />
      </div>
    );
  }

  const { family, label, value, art } = cardFace(card);
  return (
    <div className={`card card--${family}`}>
      <img
        className="card__art"
        src={art}
        alt=""
        draggable={false}
        style={card.type === 'VILLE' ? { objectPosition: `${((card.variant ?? 1) - 1) * 50}% 0` } : undefined}
      />
      {value && <span className="card__value">{value}</span>}
      <span className="card__label">{label}</span>
    </div>
  );
}
