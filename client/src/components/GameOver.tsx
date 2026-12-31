import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { PublicPlayerState } from '@district-noir/shared';
import { SOUTIEN_LABELS } from '@district-noir/shared';
import { useGameStore } from '../store/gameStore';
import { leaveRoom, requestRematch } from '../socket/useSocket';
import { SOUTIEN_ORDER } from '../game/cards';
import { summarizeHarvest } from '../game/score';
import { useCountUp } from '../hooks/useCountUp';
import { GameCard } from './GameCard';
import { LampScene } from './LampScene';
import { ScoreTable } from './ScoreTable';
import { CollectedCardsSheet } from './modals/CollectedCardsSheet';

/** Le temps de voir la dernière action sur la table avant le résultat. */
const REVEAL_DELAY_MS = 1400;
const ROW_STEP_MS = 350;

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

  const title = { win: 'Victoire', lose: 'Défaite', tie: 'Égalité' }[outcome];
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
      <div className={`gameover gameover--${outcome} gameover--ville`}>
        <div className="gameover__intro">
          <h1 className="title">{title}</h1>
          <p>
            {outcome === 'win' ? 'Tu as réuni les 3 Ville.' : `${opponent.name} a réuni les 3 Ville.`} La partie s’arrête là,
            sans compter les points.
          </p>
        </div>
        <div className="panorama">
          {([1, 2, 3] as const).map((variant) => (
            <GameCard key={variant} card={{ id: `ville-${variant}`, type: 'VILLE', variant }} />
          ))}
        </div>
        {buttons}
        {cardsSheet}
      </div>
    );
  }

  return (
    <div className={`gameover gameover--${outcome}`}>
      <div className="gameover__intro">
        <h1 className="title">{title}</h1>
        <p>{explainResult(outcome, me, opponent)}</p>
      </div>
      <div className="gameover__scene">
        <LampScene tone={{ win: 'gold', lose: 'red', tie: 'grey' }[outcome] as 'gold' | 'red' | 'grey'} figures={outcome === 'tie' ? 2 : 1} />
      </div>
      <div className="gameover__panel">
        <div className="gameover__totals">
          <FinalTotal player={me} rival={opponent} isWinner={outcome === 'win'} />
          <FinalTotal player={opponent} rival={me} isWinner={outcome === 'lose'} />
        </div>
        <ScoreTable mine={me.collected} theirs={opponent.collected} myName={me.name} theirName={opponent.name} animated />
        {buttons}
      </div>
      {cardsSheet}
    </div>
  );
}

function explainResult(outcome: 'win' | 'lose' | 'tie', me: PublicPlayerState, opponent: PublicPlayerState): string {
  if (outcome === 'tie') return 'Aucune majorité ne départage la partie.';
  if (me.score === opponent.score) {
    const mine = summarizeHarvest(me.collected, opponent.collected);
    const theirs = summarizeHarvest(opponent.collected, me.collected);
    const decisive = [...SOUTIEN_ORDER].reverse().find((t) => mine.soutiens[t].count !== theirs.soutiens[t].count);
    if (decisive) return `Égalité aux points, la majorité de ${SOUTIEN_LABELS[decisive]}s départage.`;
  }
  return outcome === 'win' ? 'La ville est à toi.' : `La ville est à ${opponent.name}.`;
}

/** Le total grimpe au rythme des lignes du tableau et finit sur le score du serveur. */
function FinalTotal({ player, rival, isWinner }: { player: PublicPlayerState; rival: PublicPlayerState; isWinner: boolean }) {
  const { soutiens, serie, alliance, trahison } = summarizeHarvest(player.collected, rival.collected);
  const gains = [...SOUTIEN_ORDER.map((t) => soutiens[t].points), serie, alliance.points, trahison.points];
  const steps = gains.map((_, i) => gains.slice(0, i + 1).reduce((sum, g) => sum + g, 0));
  const total = useCountUp([0, ...steps.slice(0, -1), player.score], ROW_STEP_MS);

  return (
    <div className={isWinner ? 'final-total final-total--winner' : 'final-total'}>
      <span>{player.name}</span>
      <strong aria-label={`${player.score} points`}>{total}</strong>
    </div>
  );
}
