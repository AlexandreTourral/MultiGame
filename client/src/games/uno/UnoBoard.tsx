import { useState } from 'react';
import type { UnoAction, UnoCard, UnoColor, UnoView } from '@district-noir/shared';
import { UNO_TARGET_SCORE } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { CardFan } from '../../table/components/CardFan';
import { Notice } from '../../table/components/Notice';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { fromMySeat, seatName } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { UnoCardFace } from './UnoCardFace';

const COLORS: { id: UnoColor; label: string }[] = [
  { id: 'red', label: 'Rouge' },
  { id: 'yellow', label: 'Jaune' },
  { id: 'green', label: 'Vert' },
  { id: 'blue', label: 'Bleu' },
];
const colorRank = (card: UnoCard) => (card.color ? COLORS.findIndex((c) => c.id === card.color) : COLORS.length);

function promptFor(view: UnoView): string {
  if (view.phase === 'CHALLENGE') return 'Accepte le +4, ou conteste-le si tu sens le bluff.';
  if (view.drawnId !== null) return 'Joue la carte piochée, ou passe.';
  return view.playableIds.length > 0 ? 'Joue une carte, ou pioche.' : 'Aucune carte ne va : pioche.';
}

export function UnoBoard({ table, view, act }: BoardProps<UnoView, UnoAction>) {
  const [wildId, setWildId] = useState<number | null>(null);
  const [me, ...others] = fromMySeat(view.players, table.myId);
  const myTurn = view.waitingFor.includes(table.myId);
  const hand = [...view.hand].sort((a, b) => colorRank(a) - colorRank(b) || (a.value ?? 20) - (b.value ?? 20));
  const canDraw = myTurn && view.phase === 'PLAY' && view.drawnId === null;
  const canSayUno = !me.saidUno && (view.exposedId === me.id || (myTurn && hand.length === 2 && view.playableIds.length > 0));
  const canCatch = view.exposedId !== null && view.exposedId !== me.id;
  const ranking = [...view.players].sort((a, b) => b.score - a.score);

  const play = (card: UnoCard) => {
    if (card.color) act({ type: 'PLAY', cardId: card.id });
    else setWildId(card.id);
  };

  return (
    <>
      <PlayerStrip table={table} players={others} activeIds={view.waitingFor}>
        {(player) => (
          <>
            <span className="uno-count">
              <span className="uno-count__card" />
              {player.cardCount}
              {player.saidUno && player.cardCount === 1 && <em>Uno !</em>}
            </span>
            <span className="tg-player__info">{player.score} pts</span>
          </>
        )}
      </PlayerStrip>

      <section className="tg-center uno-center" data-color={view.color ?? 'any'}>
        <svg className={view.direction === 1 ? 'uno-direction' : 'uno-direction uno-direction--reverse'} viewBox="0 0 200 200" aria-hidden="true">
          <path d="M100 12a88 88 0 0 1 86 70M100 188a88 88 0 0 1-86-70" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          <path d="M174 78h26l-13 18zM0 122h26l-13-18z" fill="currentColor" />
        </svg>
        <div className="tg-pile">
          <button type="button" className="tg-card uno-back" disabled={!canDraw} onClick={() => act({ type: 'DRAW' })} aria-label="Piocher" />
          <span>Pioche</span>
        </div>
        <div className="tg-pile uno-top">
          <div key={view.top.id} className="uno-top__card">
            <UnoCardFace card={view.top} />
          </div>
          <span>{view.color ? COLORS.find((c) => c.id === view.color)!.label : 'Au choix'}</span>
        </div>
      </section>

      <Notice table={table} view={view} prompt={promptFor(view)} />

      <div className="tg-actions">
        {myTurn && view.phase === 'CHALLENGE' && (
          <>
            <button type="button" className="btn btn--primary" onClick={() => act({ type: 'ACCEPT' })}>
              Piocher 4
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => act({ type: 'CHALLENGE' })}>
              Contester
            </button>
          </>
        )}
        {view.drawnId !== null && (
          <button type="button" className="btn btn--secondary" onClick={() => act({ type: 'PASS' })}>
            Passer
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

      {wildId !== null && myTurn && (
        <Sheet title="Choisis une couleur">
          <div className="uno-colors">
            {COLORS.map(({ id, label }) => (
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
          rows={ranking.map((p) => ({
            id: p.id,
            gain: p.id === view.roundResult?.winnerId ? `+${view.roundResult.points}` : undefined,
            total: `${p.score} / ${UNO_TARGET_SCORE}`,
          }))}
          onNextRound={() => act({ type: 'NEXT_ROUND' })}
        />
      )}
    </>
  );
}
