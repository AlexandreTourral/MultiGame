import type { CSSProperties } from 'react';
import { cardName } from '../game/cards';
import type { PlacedCard } from '../game/tableLayout';
import { GameCard } from './GameCard';

type FlyingCardsProps = { cards: PlacedCard[]; canPlay: boolean; onPick: (cardId: string) => void };

/** Toutes les cartes de la table, dans un seul calque : un changement de place devient une animation. */
export function FlyingCards({ cards, canPlay, onPick }: FlyingCardsProps) {
  return (
    <div className="flying-cards">
      {cards.map(({ key, card, zone, transform, from, z, delay, flipDelay, shaded }) => {
        const style = { transform, zIndex: z, '--from': from, '--delay': `${delay}ms`, '--flip-delay': `${flipDelay}ms` } as CSSProperties;
        const className = `flying flying--${zone}${shaded ? ' flying--shaded' : ''}`;
        const faces = (
          <span className="flying__flip">
            {card && (
              <span className="flying__face">
                <GameCard card={card} />
              </span>
            )}
            <span className="flying__face flying__face--back" aria-hidden={card ? true : undefined}>
              <GameCard card={null} />
            </span>
          </span>
        );
        // Toujours un bouton : changer de balise recréerait la carte et couperait son vol.
        return (
          <button
            key={key}
            type="button"
            className={className}
            style={style}
            disabled={zone !== 'hand' || !canPlay}
            aria-hidden={zone === 'harvest' ? true : undefined}
            aria-label={card ? cardName(card) : 'Carte cachée'}
            onClick={() => card && onPick(card.id)}
          >
            {faces}
          </button>
        );
      })}
    </div>
  );
}
