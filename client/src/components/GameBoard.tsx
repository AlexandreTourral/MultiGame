import { useRef, useState } from 'react';
import type { PublicGameState } from '@district-noir/shared';
import { useGameStore } from '../store/gameStore';
import { leaveRoom, sendAction } from '../socket/useSocket';
import { cardName } from '../game/cards';
import { dealDuration, layoutCards, TAKE_COUNT } from '../game/tableLayout';
import { summarizeHarvest } from '../game/score';
import { useDealing } from '../hooks/useDealing';
import { useLastTake } from '../hooks/useLastTake';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useSlots } from '../hooks/useSlots';
import { useStagedGame } from '../hooks/useStagedGame';
import { ActionBar } from './ActionBar';
import { CoinToss } from './CoinToss';
import { FlyingCards } from './FlyingCards';
import { GameCard } from './GameCard';
import { HarvestTally } from './HarvestTally';
import { PlayerStatus } from './PlayerStatus';
import { ScoreTable } from './ScoreTable';
import { ScoreTotals } from './ScoreTotals';
import { TakeEffect } from './TakeEffect';
import { DisconnectSheet } from './modals/DisconnectSheet';
import { HarvestSheet } from './modals/HarvestSheet';

/** Ordinateur, ou téléphone tenu à l'horizontale. */
const WIDE_TABLE = '(min-width: 1000px) and (min-height: 600px), (min-width: 640px) and (max-height: 480px)';

const HAND_SIZE = 5;
const NO_CARDS: ReadonlySet<string> = new Set();

export function GameBoard() {
  const { gameState, playerId } = useGameStore();
  if (!gameState || !playerId || gameState.players.length === 0) return null;
  return <Game key={gameState.gameId} latest={gameState} playerId={playerId} />;
}

/** Une partie : le lancer du jeton, puis la table. */
function Game({ latest, playerId }: { latest: PublicGameState; playerId: string }) {
  // Pas de nouveau lancer si on revient dans une partie déjà entamée
  const [tossing, setTossing] = useState(
    () => latest.round === 1 && latest.players.every((p) => p.handCount === HAND_SIZE && !p.hasTakenThisRound),
  );
  if (tossing) return <CoinToss state={latest} playerId={playerId} onDone={() => setTossing(false)} />;
  return <Table latest={latest} playerId={playerId} />;
}

function Table({ latest, playerId }: { latest: PublicGameState; playerId: string }) {
  const { errorMessage, opponentDisconnected } = useGameStore();
  const { state, stage } = useStagedGame(latest);
  const isWide = useMediaQuery(WIDE_TABLE);
  const boardRef = useRef<HTMLDivElement>(null);
  const slots = useSlots(boardRef, isWide ? 'wide' : 'compact');
  const take = useLastTake(state);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [harvestOpen, setHarvestOpen] = useState(false);
  // Les cartes déjà en ligne à l'ouverture viennent de la pioche, les suivantes de l'adversaire.
  const [opening] = useState(() => ({ round: latest.round, lineIds: new Set(latest.line.map((c) => c.id)) }));
  const dealtLineIds = state.round === opening.round ? opening.lineIds : NO_CARDS;
  const isDealing = useDealing(state.round, dealDuration(dealtLineIds.size));

  const me = state.players.find((p) => p.id === playerId)!;
  const opponent = state.players.find((p) => p.id !== playerId)!;
  const isOver = state.phase === 'GAME_OVER';
  const isMyTurn = stage === 'live' && !isDealing && !isOver && state.currentPlayerId === playerId;
  const selected = isMyTurn ? (state.myHand.find((c) => c.id === pickedId) ?? null) : null;
  const selectedId = selected?.id ?? null;
  const takeable = Math.min(TAKE_COUNT, state.line.length);
  const activePlayer = isMyTurn ? me : opponent;
  const isLit = takeable > 0 && !isOver && !isDealing && !activePlayer.hasTakenThisRound;

  const cards = slots ? layoutCards({ state, slots, playerId, selectedId, dealtLineIds }) : [];

  const playCard = (cardId: string) => {
    setPickedId(null);
    sendAction({ type: 'PLAY_CARD', cardId });
  };
  // Premier toucher : la carte se lève. Second toucher : elle est jouée.
  const pickCard = (cardId: string) => (cardId === selectedId ? playCard(cardId) : setPickedId(cardId));
  const takeCards = () => {
    setPickedId(null);
    sendAction({ type: 'TAKE_CARDS' });
  };

  const headline = isOver
    ? 'Fin de partie'
    : stage !== 'live'
      ? 'Fin de la manche'
      : isDealing
        ? 'Distribution'
        : !isMyTurn
          ? `${opponent.name} réfléchit`
          : state.myHand.length === 0
            ? 'Main vide, prends les cartes'
            : me.hasTakenThisRound
              ? 'À toi, joue une carte'
              : 'À toi de jouer';

  return (
    <div ref={boardRef} className={isWide ? 'table table--wide' : 'table'}>
      <header className="table__opponent">
        <PlayerStatus name={opponent.name} handCount={opponent.handCount} hasTaken={opponent.hasTakenThisRound} startedRound={state.roundStarterId === opponent.id} side="opponent" />
        <div className="table__opponent-hand" data-slot="opponent" />
      </header>

      <div className="table__scores">
        {!isWide && <HarvestTally mine={me.collected} theirs={opponent.collected} onOpen={() => setHarvestOpen(true)} />}
        <div className="table__round">
          <span>
            Manche {state.round} sur {state.maxRounds}
          </span>
          <span className="table__deck">
            Pioche {state.deckCount}
            <span className="table__deck-card" data-slot="deck">
              {state.deckCount > 0 && <GameCard card={null} />}
            </span>
          </span>
        </div>
        {isWide && (
          <>
            <ScoreTable mine={me.collected} theirs={opponent.collected} myName={me.name} theirName={opponent.name} asHarvestTarget />
            <ScoreTotals
              mine={summarizeHarvest(me.collected, opponent.collected).total}
              theirs={summarizeHarvest(opponent.collected, me.collected).total}
            />
          </>
        )}
      </div>

      <div className="table__shadow" data-slot="shadow" />
      <div className={`table__light${isLit ? (isMyTurn ? ' table__light--mine' : ' table__light--on') : ''}`}>
        <svg className="table__cone" viewBox="0 0 390 170" preserveAspectRatio="none" aria-hidden="true">
          <path d="M195 12L388 170H2Z" />
        </svg>
        <svg className="table__lamp" viewBox="0 0 44 20" aria-hidden="true">
          <path d="M3 15H41L32 1H12Z" />
          <ellipse cx="22" cy="15" rx="15" ry="4" />
        </svg>
        <div className="table__light-cards" data-slot="light" />
      </div>

      <div className="table__message" aria-live="polite">
        <strong key={headline} className={isMyTurn ? 'table__headline table__headline--mine' : 'table__headline'}>
          {headline}
        </strong>
        <span>{state.lastAction}</span>
      </div>

      <div className="table__hand" data-slot="hand" />
      <FlyingCards cards={cards} canPlay={isMyTurn} onPick={pickCard} />
      <TakeEffect key={take.id} taken={take.cards} />

      <PlayerStatus name={me.name} handCount={state.myHand.length} hasTaken={me.hasTakenThisRound} startedRound={state.roundStarterId === me.id} side="me" />
      <ActionBar
        takeable={takeable}
        canTake={isMyTurn && !me.hasTakenThisRound && takeable > 0}
        hasTaken={me.hasTakenThisRound}
        handIsEmpty={isMyTurn && state.myHand.length === 0}
        isMyTurn={isMyTurn}
        selectedName={selected && cardName(selected)}
        onTake={takeCards}
        onPlay={() => selectedId && playCard(selectedId)}
      />

      {stage === 'roundBanner' && (
        <div className="round-banner" role="status">
          <strong>Manche {latest.round}</strong>
          <span>5 nouvelles cartes chacun, prise rechargée</span>
        </div>
      )}
      {errorMessage && (
        <div className="toast" role="alert">
          {errorMessage}
        </div>
      )}
      {harvestOpen && !isOver && (
        <HarvestSheet
          mine={me.collected}
          theirs={opponent.collected}
          myName={me.name}
          theirName={opponent.name}
          onClose={() => setHarvestOpen(false)}
        />
      )}
      {opponentDisconnected && !isOver && <DisconnectSheet opponentName={opponent.name} onLeave={leaveRoom} />}
    </div>
  );
}
