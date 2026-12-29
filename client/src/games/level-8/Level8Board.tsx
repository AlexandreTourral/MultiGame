import { useState } from 'react';
import type { Level8Action, Level8Card, Level8Player, Level8View, TableState } from '@district-noir/shared';
import { LEVEL_LABELS, extendGroup } from '@district-noir/shared';
import { CardFan } from '../../table/components/CardFan';
import { Notice } from '../../table/components/Notice';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { fromMySeat, seatColor, seatName } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { Level8Face } from './Level8Face';

const COLOR_ORDER = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];
const sorters = {
  value: (a: Level8Card, b: Level8Card) => (a.value ?? 99) - (b.value ?? 99) || a.id - b.id,
  color: (a: Level8Card, b: Level8Card) =>
    (a.color ? COLOR_ORDER.indexOf(a.color) : 9) - (b.color ? COLOR_ORDER.indexOf(b.color) : 9) || (a.value ?? 99) - (b.value ?? 99),
};

type SeatRowProps = {
  table: TableState;
  player: Level8Player;
  active: boolean;
  /** Carte choisie, à ajouter à une combinaison. */
  selected: Level8Card | undefined;
  onTakeDiscard?: () => void;
  onAdd: (group: number) => void;
  onSkip?: () => void;
};

function SeatRow({ table, player, active, selected, onTakeDiscard, onAdd, onSkip }: SeatRowProps) {
  return (
    <li className={active ? 'l8-seat l8-seat--active' : 'l8-seat'}>
      <div className="l8-seat__who">
        <span className="tg-player__name">
          <span className="tg-seat__dot" style={{ background: seatColor(table, player.id) }} />
          <span>{seatName(table, player.id)}</span>
        </span>
        <span className="l8-seat__info">
          Niv. {player.level} · {player.cardCount} c.
          {player.skipped && ' · passe'}
        </span>
      </div>
      <div className="l8-seat__groups">
        {player.groups.map((group, i) => {
          const fits = selected !== undefined && extendGroup(group, selected) !== null;
          const cards = group.cards.map((card) => <Level8Face key={card.id} card={card} />);
          return fits ? (
            <button key={i} type="button" className="l8-group l8-group--open" onClick={() => onAdd(i)} aria-label="Ajouter la carte ici">
              {cards}
            </button>
          ) : (
            <div key={i} className="l8-group">
              {cards}
            </div>
          );
        })}
      </div>
      {onSkip && (
        <button type="button" className="btn btn--primary l8-seat__skip" onClick={onSkip}>
          Faire passer
        </button>
      )}
      <div className="l8-seat__discard">
        {player.discardTop ? (
          <Level8Face key={player.discardTop.id} card={player.discardTop} onClick={onTakeDiscard} />
        ) : (
          <span className="tg-card tg-card--empty" />
        )}
      </div>
    </li>
  );
}

function promptFor(view: Level8View, laid: boolean): string {
  if (view.phase === 'DRAW') return 'Pioche, ou prends le dessus d’une défausse.';
  if (view.layable) return 'Tu peux poser ton niveau !';
  return laid ? 'Complète, puis défausse une carte.' : 'Choisis une carte à défausser.';
}

export function Level8Board({ table, view, act }: BoardProps<Level8View, Level8Action>) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'value' | 'color'>('value');
  const players = fromMySeat(view.players, table.myId);
  const me = players[0];
  const myTurn = view.waitingFor.includes(table.myId);
  const drawing = myTurn && view.phase === 'DRAW';
  const playing = myTurn && view.phase === 'PLAY';
  const selected = playing ? view.hand.find((c) => c.id === selectedId) : undefined;
  const laid = me.groups.length > 0;
  const skipTargets = selected?.kind === 'skip' ? players.slice(1).filter((p) => !p.skipped) : [];
  const ranking = [...view.players].sort((a, b) => b.level - a.level);

  return (
    <>
      <ul className="l8-table">
        {[...players.slice(1), me].map((player) => (
          <SeatRow
            key={player.id}
            table={table}
            player={player}
            active={view.waitingFor.includes(player.id)}
            selected={laid ? selected : undefined}
            onTakeDiscard={
              drawing && player.discardTop?.kind !== 'skip' ? () => act({ type: 'DRAW_DISCARD', fromId: player.id }) : undefined
            }
            onAdd={(group) => act({ type: 'ADD', cardId: selected!.id, ownerId: player.id, group })}
            onSkip={skipTargets.includes(player) ? () => act({ type: 'SKIP', cardId: selected!.id, targetId: player.id }) : undefined}
          />
        ))}
      </ul>

      <div className="l8-goal">
        <span className="l8-goal__level">{me.level}</span>
        <span>
          {laid ? 'Niveau posé' : 'À poser'} : {LEVEL_LABELS[me.level - 1]}
        </span>
        <button type="button" className="text-button" onClick={() => setSortBy(sortBy === 'value' ? 'color' : 'value')}>
          Trier par {sortBy === 'value' ? 'couleur' : 'valeur'}
        </button>
      </div>

      <Notice table={table} view={view} prompt={promptFor(view, laid)} />

      <div className="tg-actions">
        {drawing && (
          <button type="button" className="btn btn--primary" onClick={() => act({ type: 'DRAW_DECK' })}>
            Piocher
          </button>
        )}
        {view.layable && (
          <button type="button" className="btn btn--primary" onClick={() => act({ type: 'LAY' })}>
            Poser mon niveau
          </button>
        )}
        {playing && skipTargets.length === 0 && (
          <button
            type="button"
            className="btn btn--secondary"
            disabled={!selected}
            onClick={() => act({ type: 'DISCARD', cardId: selected!.id })}
          >
            Défausser
          </button>
        )}
      </div>

      <CardFan cards={[...view.hand].sort(sorters[sortBy])}>
        {(card) => (
          <Level8Face
            card={card}
            selected={card.id === selected?.id}
            marked={view.layable?.includes(card.id)}
            onClick={playing ? () => setSelectedId(card.id === selectedId ? null : card.id) : undefined}
          />
        )}
      </CardFan>

      {(view.phase === 'ROUND_END' || table.phase === 'OVER') && (
        <ScoreSheet
          key={view.round}
          table={table}
          view={view}
          title={`Fin de la manche ${view.round}`}
          rows={ranking.map((p) => {
            const gain = view.roundResult?.gains[p.id];
            return { id: p.id, gain: gain ? `+${gain}` : undefined, total: `Niveau ${p.level}`, detail: LEVEL_LABELS[p.level - 1] };
          })}
          onNextRound={() => act({ type: 'NEXT_ROUND' })}
        />
      )}
    </>
  );
}
