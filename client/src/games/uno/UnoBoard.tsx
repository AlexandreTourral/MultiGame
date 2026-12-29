import { useState } from 'react';
import type { UnoAction, UnoCard, UnoView } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { CardFan } from '../../table/components/CardFan';
import { Notice } from '../../table/components/Notice';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { TurnTimer } from '../../table/components/TurnTimer';
import { fromMySeat, seatName } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { UNO_COLORS, colorLabel } from './colors';
import { UnoCardBack, UnoCardFace } from './UnoCardFace';

const colorRank = (card: UnoCard) => (card.color ? UNO_COLORS.findIndex((c) => c.id === card.color) : UNO_COLORS.length);

function promptFor(view: UnoView): string {
  const canPlay = view.playableIds.length > 0;
  switch (view.phase) {
    case 'PENALTY':
      if (view.penalty!.canChallenge) return canPlay ? 'Réponds, accepte ou conteste le +4.' : 'Accepte le +4, ou conteste-le si tu sens le bluff.';
      return 'Réponds avec une carte, ou pioche tout.';
    case 'SWAP':
      return 'Touche le joueur avec qui échanger ta main.';
    case 'MORE':
      return 'Pose tes autres cartes identiques, ou termine.';
    default:
      if (view.drawnId !== null) return view.canPass ? 'Joue la carte piochée, ou passe.' : 'Joue la carte piochée.';
      if (!canPlay) return 'Aucune carte ne va : pioche.';
      return view.canDraw ? 'Joue une carte, ou pioche.' : 'Joue une carte.';
  }
}

export function UnoBoard({ table, view, act }: BoardProps<UnoView, UnoAction>) {
  const [wildId, setWildId] = useState<number | null>(null);
  const [me, ...others] = fromMySeat(view.players, table.myId);
  const myTurn = view.waitingFor.includes(table.myId);
  const hand = [...view.hand].sort((a, b) => colorRank(a) - colorRank(b) || (a.value ?? 20) - (b.value ?? 20));
  const canSayUno = view.rules.callUno && !me.saidUno && (view.exposedId === me.id || (myTurn && hand.length === 2 && view.playableIds.length > 0));
  const canCatch = view.exposedId !== null && view.exposedId !== me.id;
  const ranking = [...view.players].sort((a, b) => (view.rules.scoring === 'loser' ? a.score - b.score : b.score - a.score));

  const play = (card: UnoCard) => {
    // La couleur d'un joker peut être tirée au sort
    if (card.color || view.rules.colorRoulette) act({ type: 'PLAY', cardId: card.id });
    else setWildId(card.id);
  };

  return (
    <>
      <PlayerStrip
        table={table}
        players={others}
        activeIds={view.waitingFor}
        selectable={myTurn && view.phase === 'SWAP' ? others.map((p) => p.id) : []}
        onSelect={(targetId) => act({ type: 'SWAP', targetId })}
      >
        {(player) => (
          <>
            <span className="uno-count">
              <span className="uno-count__card" />
              {player.cardCount}
              {player.saidUno && player.cardCount === 1 && <em>Uno !</em>}
            </span>
            {view.rules.target > 0 && <span className="tg-player__info">{player.score} pts</span>}
          </>
        )}
      </PlayerStrip>

      <section className="tg-center uno-center" data-color={view.color ?? 'any'}>
        <svg className={view.direction === 1 ? 'uno-direction' : 'uno-direction uno-direction--reverse'} viewBox="0 0 200 200" aria-hidden="true">
          <path d="M100 12a88 88 0 0 1 86 70M100 188a88 88 0 0 1-86-70" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M174 78h26l-13 18zM0 122h26l-13-18z" fill="currentColor" />
        </svg>
        <div className="tg-pile">
          <UnoCardBack onClick={view.canDraw ? () => act({ type: 'DRAW' }) : undefined} />
          <span>Pioche</span>
        </div>
        <div className="tg-pile uno-top">
          <div key={view.top.id} className="uno-top__card">
            <UnoCardFace card={view.top} />
          </div>
          <span>{view.color ? colorLabel(view.color) : 'Au choix'}</span>
          {view.penalty && <strong className="uno-penalty">+{view.penalty.count}</strong>}
        </div>
      </section>

      {view.remainingMs !== null && <TurnTimer key={`${view.notice.id}-${view.currentId}`} remainingMs={view.remainingMs} />}

      <Notice table={table} view={view} prompt={promptFor(view)} />

      <div className="tg-actions">
        {myTurn && view.phase === 'PENALTY' && (
          <button type="button" className="btn btn--primary" onClick={() => act({ type: 'ACCEPT' })}>
            Piocher {view.penalty!.count}
          </button>
        )}
        {view.penalty?.canChallenge && (
          <button type="button" className="btn btn--secondary" onClick={() => act({ type: 'CHALLENGE' })}>
            Contester
          </button>
        )}
        {view.canPass && (
          <button type="button" className="btn btn--secondary" onClick={() => act({ type: 'PASS' })}>
            {view.phase === 'MORE' ? 'Terminer' : 'Passer'}
          </button>
        )}
        {canSayUno && (
          <button type="button" className="btn btn--primary uno-shout" onClick={() => act({ type: 'SAY_UNO' })}>
            Uno !
          </button>
        )}
        {canCatch && (
          <button type="button" className="btn btn--primary uno-shout" onClick={() => act({ type: 'CATCH_UNO' })}>
            Contre-Uno sur {seatName(table, view.exposedId!)} !
          </button>
        )}
      </div>

      <CardFan cards={hand}>
        {(card) => {
          const playable = view.playableIds.includes(card.id);
          return <UnoCardFace card={card} dimmed={myTurn && !playable} onClick={playable ? () => play(card) : undefined} />;
        }}
      </CardFan>

      {wildId !== null && view.playableIds.includes(wildId) && (
        <Sheet title="Choisis une couleur">
          <div className="uno-colors">
            {UNO_COLORS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={`uno-colors__choice uno-card--${id}`}
                onClick={() => {
                  act({ type: 'PLAY', cardId: wildId, color: id });
                  setWildId(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn--secondary" onClick={() => setWildId(null)}>
            Annuler
          </button>
        </Sheet>
      )}

      {view.phase === 'ROUND_END' && (
        <ScoreSheet
          key={view.round}
          table={table}
          view={view}
          title={`Fin de la manche ${view.round}`}
          rows={ranking.map((p) => {
            const gain = view.roundResult?.points[p.id];
            return {
              id: p.id,
              gain: gain ? `+${gain}` : undefined,
              total: view.rules.target > 0 ? `${p.score} / ${view.rules.target}` : `${p.cardCount} carte${p.cardCount > 1 ? 's' : ''}`,
            };
          })}
          onNextRound={() => act({ type: 'NEXT_ROUND' })}
        />
      )}
    </>
  );
}
