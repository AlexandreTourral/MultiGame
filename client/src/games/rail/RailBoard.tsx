import { useLayoutEffect, useRef, useState } from 'react';
import type { RailAction, RailRoute, RailView } from '@district-noir/shared';
import { RAIL_COLORS } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { Notice } from '../../table/components/Notice';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { fromMySeat, seatColor } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { ClaimSheet } from './ClaimSheet';
import { RailMap } from './RailMap';
import { TicketCard } from './TicketCard';
import { TicketOffer } from './TicketOffer';
import { TrainCard } from './TrainCard';

const HAND_ORDER = [...RAIL_COLORS, 'loco'] as const;

export function RailBoard({ table, view, act }: BoardProps<RailView, RailAction>) {
  const [route, setRoute] = useState<RailRoute | null>(null);
  const [showTickets, setShowTickets] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  // La vue agrandie s'ouvre au milieu de la carte
  useLayoutEffect(() => {
    const area = scrollRef.current;
    if (zoomed && area) area.scrollTo((area.scrollWidth - area.clientWidth) / 2, (area.scrollHeight - area.clientHeight) / 2);
  }, [zoomed]);
  const players = fromMySeat(view.players, table.myId);
  const myTurn = view.phase === 'PLAY' && view.waitingFor.includes(table.myId) && !view.offer;
  const goals = new Set(view.tickets.filter((t) => !t.done).flatMap((t) => [t.ticket.from, t.ticket.to]));
  const stuck = myTurn && !view.secondDraw && view.deckCount + view.faceUp.length + view.ticketsLeft === 0;
  const ranking = [...view.players].sort((a, b) => b.score - a.score);
  const prompt = view.offer
    ? 'Choisis tes billets.'
    : view.secondDraw
      ? 'Prends une deuxième carte.'
      : 'Prends des cartes, une route ou des billets.';

  return (
    <>
      <PlayerStrip table={table} players={players} activeIds={view.waitingFor}>
        {(player) => (
          <span className="tg-player__info">
            <b>{player.score}</b> pts
            <br />
            {player.trains} wagons
            <br />
            {player.cardCount} cartes
          </span>
        )}
      </PlayerStrip>

      <div className={zoomed ? 'rail-viewport rail-viewport--zoomed' : 'rail-viewport'}>
        <div className="rail-viewport__scroll" ref={scrollRef}>
          <RailMap
            claimed={view.claimed}
            colorOf={(id) => seatColor(table, id)}
            goals={goals}
            selectedId={route?.id ?? null}
            onSelect={setRoute}
          />
        </div>
        <button type="button" className="rail-zoom" onClick={() => setZoomed(!zoomed)}>
          {zoomed ? 'Vue entière' : 'Agrandir'}
        </button>
      </div>

      <Notice table={table} view={view} prompt={prompt} />

      <div className="rail-market">
        <button
          type="button"
          className="rail-deck"
          disabled={!myTurn || view.deckCount === 0}
          onClick={() => act({ type: 'DRAW_CARD', slot: null })}
        >
          Pioche
        </button>
        {view.faceUp.map((card, slot) => (
          <TrainCard
            key={`${slot}-${card}`}
            card={card}
            onClick={myTurn && !(view.secondDraw && card === 'loco') ? () => act({ type: 'DRAW_CARD', slot }) : undefined}
          />
        ))}
      </div>

      <div className="rail-hand" aria-label="Ma main">
        {HAND_ORDER.filter((c) => view.hand[c]).map((card) => (
          <TrainCard key={card} card={card} count={view.hand[card]} />
        ))}
      </div>

      <div className="tg-actions">
        <button type="button" className="btn btn--secondary" onClick={() => setShowTickets(true)}>
          Mes billets ({view.tickets.filter((t) => t.done).length}/{view.tickets.length})
        </button>
        {stuck && (
          <button type="button" className="btn btn--secondary" onClick={() => act({ type: 'PASS' })}>
            Passer
          </button>
        )}
      </div>

      {route && !view.claimed[route.id] && !view.offer && (
        <ClaimSheet route={route} view={view} myId={table.myId} act={act} onClose={() => setRoute(null)} />
      )}
      {showTickets && !view.offer && (
        <Sheet title="Mes billets">
          {view.tickets.map(({ ticket, done }) => (
            <TicketCard key={ticket.id} ticket={ticket} done={done} />
          ))}
          <button
            type="button"
            className="btn btn--secondary"
            disabled={!myTurn || view.secondDraw || view.ticketsLeft === 0}
            onClick={() => {
              act({ type: 'DRAW_TICKETS' });
              setShowTickets(false);
            }}
          >
            Tirer 3 nouveaux billets
          </button>
          <button type="button" className="btn btn--primary" onClick={() => setShowTickets(false)}>
            Fermer
          </button>
        </Sheet>
      )}
      {view.offer && (
        <TicketOffer key={view.offer.tickets[0]?.id} offer={view.offer} onKeep={(ids) => act({ type: 'KEEP_TICKETS', ids })} />
      )}

      {view.phase === 'OVER' && (
        <ScoreSheet
          table={table}
          view={view}
          title="Fin de la partie"
          rows={ranking.map(({ id, final }) => {
            const done = final!.tickets.filter((t) => t.done).length;
            const tickets = final!.total - final!.routes - final!.longestBonus;
            return {
              id,
              total: `${final!.total}`,
              detail: `Routes ${final!.routes} · billets ${tickets > 0 ? '+' : ''}${tickets} (${done}/${final!.tickets.length})${final!.longestBonus ? ' · plus long chemin +10' : ''}`,
            };
          })}
        />
      )}
    </>
  );
}
