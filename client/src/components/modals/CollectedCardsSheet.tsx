import type { PublicPlayerState } from '@district-noir/shared';
import { sortCards } from '../../game/cards';
import { GameCard } from '../GameCard';
import { Sheet } from './Sheet';

type CollectedCardsSheetProps = { players: PublicPlayerState[]; onClose: () => void };

/** Fin de partie : toutes les cartes récoltées par chaque joueur, une par une. */
export function CollectedCardsSheet({ players, onClose }: CollectedCardsSheetProps) {
  return (
    <Sheet title="Les cartes de chacun" wide>
      <div className="collected">
        {players.map((player) => (
          <CollectedCards key={player.id} player={player} />
        ))}
      </div>
      <button type="button" className="btn btn--primary" onClick={onClose} autoFocus>
        Revenir au résultat
      </button>
    </Sheet>
  );
}

function CollectedCards({ player }: { player: PublicPlayerState }) {
  const count = player.collected.length;
  return (
    <section className="collected__player">
      <h3 className="collected__heading">
        <span className="collected__name">{player.name}</span>
        <span className="collected__count">
          {count} carte{count > 1 ? 's' : ''}
        </span>
      </h3>
      {count === 0 ? (
        <p className="sheet__text">Aucune carte prise.</p>
      ) : (
        <ul className="collected__cards">
          {sortCards(player.collected).map((card) => (
            <li key={card.id}>
              <GameCard card={card} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
