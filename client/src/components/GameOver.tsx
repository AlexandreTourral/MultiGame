import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import { leaveRoom, requestRematch } from '../socket/useSocket';
import { CityVictory } from './CityVictory';
import { PointsResult } from './PointsResult';
import { CollectedCardsSheet } from './modals/CollectedCardsSheet';

/** Le temps de voir la dernière action sur la table avant le résultat. */
const REVEAL_DELAY_MS = 1400;

export function GameOver() {
  const { gameState, playerId, winnerId, instantWin, rematchBlocked, errorMessage } = useGameStore();
  const [revealed, setRevealed] = useState(false);
  const [cardsOpen, setCardsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), REVEAL_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const me = gameState?.players.find((p) => p.id === playerId);
  const opponent = gameState?.players.find((p) => p.id !== playerId);
  if (!revealed || !me || !opponent) return null;

  const outcome = winnerId === null ? 'tie' : winnerId === playerId ? 'win' : 'lose';
  const buttons = (
    <div className="gameover__actions">
      <button type="button" className="btn btn--secondary gameover__cards-button" onClick={() => setCardsOpen(true)}>
        Voir les cartes de chacun
      </button>
      <button type="button" className="btn btn--primary" onClick={rematchBlocked ? leaveRoom : requestRematch}>
        {rematchBlocked ? 'Nouvelle partie' : 'Rejouer'}
      </button>
      <Link className="btn btn--secondary" to="/" onClick={leaveRoom}>
        Bibliothèque
      </Link>
      {(rematchBlocked ?? errorMessage) && (
        <p className="gameover__notice" role="status">
          {rematchBlocked ?? errorMessage}
        </p>
      )}
    </div>
  );
  const cardsSheet = cardsOpen && <CollectedCardsSheet players={[me, opponent]} onClose={() => setCardsOpen(false)} />;

  if (instantWin) {
    return (
      <div className="gameover">
        <CityVictory winnerName={outcome === 'win' ? null : opponent.name}>{buttons}</CityVictory>
        {cardsSheet}
      </div>
    );
  }

  return (
    <>
      <PointsResult me={me} opponent={opponent} outcome={outcome}>
        {buttons}
      </PointsResult>
      {cardsSheet}
    </>
  );
}
