import type { SkyjoAction, SkyjoPlayer, SkyjoView } from '@district-noir/shared';
import { Notice } from '../../table/components/Notice';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { fromMySeat } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { SkyjoCard } from './SkyjoCard';

const PROMPTS: Record<SkyjoView['step'], string> = {
  REVEAL: 'Retourne deux de tes cartes.',
  DRAW: 'Prends la carte de la défausse, ou pioche.',
  PLACE_DECK: 'Échange-la avec une de tes cartes, ou défausse-la.',
  PLACE_DISCARD: 'Choisis la carte à remplacer.',
  FLIP: 'Retourne une de tes cartes cachées.',
  ROUND_END: '',
};

function visibleSum(player: SkyjoPlayer): number {
  return player.grid.reduce((sum, slot) => sum + (slot?.value ?? 0), 0);
}

type GridProps = { player: SkyjoPlayer; canPick?: (index: number) => boolean; onPick?: (index: number) => void };

function SkyjoGrid({ player, canPick, onPick }: GridProps) {
  return (
    <div className="skyjo-grid">
      {player.grid.map((slot, i) =>
        slot ? (
          <SkyjoCard key={i} value={slot.value} onClick={canPick?.(i) ? () => onPick?.(i) : undefined} />
        ) : (
          <span key={i} className="skyjo-grid__gone" />
        ),
      )}
    </div>
  );
}

export function SkyjoBoard({ table, view, act }: BoardProps<SkyjoView, SkyjoAction>) {
  const [me, ...others] = fromMySeat(view.players, table.myId);
  const myTurn = view.waitingFor.includes(table.myId);
  const { step } = view;
  const placing = step === 'PLACE_DECK' || step === 'PLACE_DISCARD';

  const canPick = (index: number) => {
    if (!myTurn) return false;
    if (placing) return true;
    return (step === 'REVEAL' || step === 'FLIP') && me.grid[index]?.value === null;
  };
  const pick = (slot: number) => act({ type: placing ? 'SWAP' : step === 'REVEAL' ? 'REVEAL' : 'FLIP', slot });
  const canDraw = myTurn && step === 'DRAW';
  const ranking = [...view.players].sort((a, b) => a.total - b.total);

  return (
    <>
      <PlayerStrip table={table} players={others} activeIds={view.waitingFor} className="skyjo-others">
        {(player) => (
          <>
            <SkyjoGrid player={player} />
            <span className="tg-player__info">
              {visibleSum(player)} · total {player.total}
            </span>
          </>
        )}
      </PlayerStrip>

      <section className="tg-center skyjo-center">
        <div className="tg-pile">
          <SkyjoCard value={null} onClick={canDraw ? () => act({ type: 'DRAW_DECK' }) : undefined} label="Pioche" />
          <span>Pioche</span>
        </div>
        <div className="tg-pile">
          {view.discardTop === null ? (
            <span className="tg-card tg-card--empty" />
          ) : (
            <SkyjoCard
              key={`${view.discardTop}-${view.notice.id}`}
              value={view.discardTop}
              onClick={
                canDraw
                  ? () => act({ type: 'TAKE_DISCARD' })
                  : myTurn && step === 'PLACE_DECK'
                    ? () => act({ type: 'DISCARD' })
                    : undefined
              }
              label={step === 'PLACE_DECK' ? 'Défausser la carte piochée' : `Défausse, carte ${view.discardTop}`}
            />
          )}
          <span>Défausse</span>
        </div>
        {placing && (
          <div className="tg-pile tg-pile--held">
            <SkyjoCard value={view.held} />
            <span>{myTurn ? 'Ta carte' : 'En main'}</span>
          </div>
        )}
        {myTurn && step === 'PLACE_DECK' && (
          <button type="button" className="btn btn--secondary" onClick={() => act({ type: 'DISCARD' })}>
            Défausser
          </button>
        )}
      </section>

      <Notice table={table} view={view} prompt={PROMPTS[step]} />

      <section className="skyjo-mine">
        <SkyjoGrid player={me} canPick={canPick} onPick={pick} />
        <span className="tg-actions__info">
          Visible {visibleSum(me)} · total {me.total}
        </span>
      </section>

      {step === 'ROUND_END' && (
        <ScoreSheet
          key={view.round}
          table={table}
          view={view}
          title={`Fin de la manche ${view.round}`}
          rows={ranking.map((p) => ({
            id: p.id,
            gain: `${p.roundScore! > 0 ? '+' : ''}${p.roundScore}`,
            total: `${p.total}`,
            detail: p.doubled ? 'Score doublé' : undefined,
          }))}
          onNextRound={() => act({ type: 'NEXT_ROUND' })}
        />
      )}
    </>
  );
}
