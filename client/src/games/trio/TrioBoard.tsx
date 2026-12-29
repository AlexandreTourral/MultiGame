import { useState } from 'react';
import type { TrioAction, TrioPlayer, TrioView } from '@district-noir/shared';
import { CardFan } from '../../table/components/CardFan';
import { Notice } from '../../table/components/Notice';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { fromMySeat } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { TrioCard } from './TrioCard';

const COPIES = 3;

function promptFor(view: TrioView): string {
  if (view.phase === 'SWAP') return 'Choisis une carte pour ton partenaire.';
  if (view.revealed.length === 0) return 'Dévoile une carte, où tu veux.';
  return `Trouve un autre ${view.revealed[0]}.`;
}

function WonTrios({ trios }: { trios: number[] }) {
  return (
    <span className="trio-won" aria-label={trios.length > 0 ? `Trios : ${trios.join(', ')}` : 'Aucun trio'}>
      {trios.map((value) => (
        <TrioCard key={value} value={value} />
      ))}
    </span>
  );
}

export function TrioBoard({ table, view, act }: BoardProps<TrioView, TrioAction>) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [me, ...others] = fromMySeat(view.players, table.myId);
  const myTurn = view.waitingFor.includes(table.myId);
  const revealing = myTurn && view.phase === 'PLAY';
  const swapping = myTurn && view.phase === 'SWAP';
  const links = view.rules.mode === 'spicy';
  const hiddenCount = (player: TrioPlayer) => player.cards.filter((c) => !c.up).length;
  const reveal = (targetId: string, end: 'LOW' | 'HIGH') => act({ type: 'REVEAL', targetId, end });
  const swap = (index: number | null) => {
    act({ type: 'SWAP', index });
    setChosen(null);
  };
  const isMate = (player: TrioPlayer) => view.rules.teams && player.team === me.team;
  const ranking = [...view.players].sort(
    (a, b) => Number(view.winnerIds.includes(b.id)) - Number(view.winnerIds.includes(a.id)) || b.trios.length - a.trios.length,
  );

  return (
    <>
      <PlayerStrip table={table} players={others} activeIds={view.waitingFor} className={`trio-players trio-players--${others.length}`}>
        {(player) => (
          <>
            {isMate(player) && <span className="trio-mate">Équipier</span>}
            {!isMate(player) && <WonTrios trios={player.trios} />}
            <span className="trio-hand">
              {player.cards.map((card, i) => (
                <TrioCard key={i} value={card.value} marked={card.up} />
              ))}
            </span>
            <span className="trio-asks">
              <button type="button" disabled={!revealing || hiddenCount(player) === 0} onClick={() => reveal(player.id, 'LOW')}>
                Petite
              </button>
              <button type="button" disabled={!revealing || hiddenCount(player) === 0} onClick={() => reveal(player.id, 'HIGH')}>
                Grande
              </button>
            </span>
          </>
        )}
      </PlayerStrip>

      <section className="trio-center">
        <div className="trio-search" aria-label="Cartes dévoilées ce tour-ci">
          {Array.from({ length: COPIES }, (_, i) =>
            view.revealed[i] === undefined ? <span key={i} className="tg-card tg-card--empty" /> : <TrioCard key={i} value={view.revealed[i]} links={links} />,
          )}
        </div>
        {view.middle.length > 0 && (
          <div className="trio-middle" aria-label="Centre de la table">
            {view.middle.map((card, slot) =>
              card ? (
                <TrioCard
                  key={slot}
                  value={card.value}
                  marked={card.up}
                  label={card.value === null ? `Carte cachée ${slot + 1} du centre` : undefined}
                  onClick={revealing && !card.up ? () => act({ type: 'REVEAL_MIDDLE', slot }) : undefined}
                />
              ) : (
                <span key={slot} className="tg-card tg-card--empty" />
              ),
            )}
          </div>
        )}
      </section>

      <Notice table={table} view={view} prompt={promptFor(view)} />

      <div className="trio-mine">
        <span>{view.rules.teams ? 'Trios de ton équipe' : 'Tes trios'}</span>
        {me.trios.length > 0 ? <WonTrios trios={me.trios} /> : <span>aucun</span>}
      </div>

      <CardFan cards={me.cards.map((card, id) => ({ ...card, id }))}>
        {(card) => (
          <TrioCard
            value={card.value}
            marked={card.up || (swapping && chosen === card.id)}
            links={links}
            onClick={swapping ? () => setChosen(card.id) : undefined}
          />
        )}
      </CardFan>

      <div className="tg-actions trio-actions">
        {swapping ? (
          <>
            <button type="button" className="btn btn--primary" disabled={chosen === null} onClick={() => swap(chosen)}>
              {chosen === null ? 'Échanger' : `Donner le ${me.cards[chosen]?.value}`}
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => swap(null)}>
              Ne rien échanger
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn--secondary" disabled={!revealing || hiddenCount(me) === 0} onClick={() => reveal(me.id, 'LOW')}>
              Ma plus petite
            </button>
            <button type="button" className="btn btn--secondary" disabled={!revealing || hiddenCount(me) === 0} onClick={() => reveal(me.id, 'HIGH')}>
              Ma plus grande
            </button>
          </>
        )}
      </div>

      {table.phase === 'OVER' && (
        <ScoreSheet
          table={table}
          view={view}
          title="Fin de la partie"
          teams={view.rules.teams}
          rows={ranking.map((p) => ({ id: p.id, total: String(p.trios.length), detail: p.trios.length > 0 ? `Trios : ${p.trios.join(', ')}` : 'Aucun trio' }))}
        />
      )}
    </>
  );
}
