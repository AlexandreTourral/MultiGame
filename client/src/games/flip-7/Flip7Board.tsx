import type { Flip7Action, Flip7Player, Flip7View } from '@district-noir/shared';
import { FLIP7_TARGET_SCORE } from '@district-noir/shared';
import { Notice } from '../../table/components/Notice';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { fromMySeat } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { ModifierCard, NumberCard, SpecialCard } from './Flip7Card';
import { SPECIAL_LABELS } from './labels';

const STATUS: Record<Flip7Player['status'], string> = {
  IN: 'En jeu',
  STAYED: 'Arrêté',
  FROZEN: 'Stoppé',
  BUST: 'Sauté',
  FLIP7: 'Flip 7 !',
};
const SLOTS = 7;

function PlayerCards({ player }: { player: Flip7Player }) {
  const empty = Math.max(0, SLOTS - player.numbers.length - (player.bustOn === null ? 0 : 1));
  return (
    <span className="flip7-row">
      {player.numbers.map((n) => (
        <NumberCard key={n} value={n} />
      ))}
      {player.bustOn !== null && <NumberCard value={player.bustOn} bust />}
      {Array.from({ length: empty }, (_, i) => (
        <span key={`empty-${i}`} className="tg-card tg-card--empty" />
      ))}
      {(player.modifiers.length > 0 || player.secondChance) && (
        <span className="flip7-row__extras">
          {player.modifiers.map((m) => (
            <ModifierCard key={m} value={m} />
          ))}
          {player.secondChance && <SpecialCard special="SECOND" />}
        </span>
      )}
    </span>
  );
}

export function Flip7Board({ table, view, act }: BoardProps<Flip7View, Flip7Action>) {
  const players = fromMySeat(view.players, table.myId);
  const me = players[0];
  const myTurn = view.waitingFor.includes(table.myId);
  const choosing = myTurn && view.pending !== null;
  const canStay = me.numbers.length + me.modifiers.length > 0;
  const ranking = [...view.players].sort((a, b) => b.total - a.total);

  return (
    <>
      <PlayerStrip
        table={table}
        players={[...players.slice(1), me]}
        activeIds={view.waitingFor}
        selectable={choosing ? view.pending!.targetIds : []}
        onSelect={(targetId) => act({ type: 'TARGET', targetId })}
        className="flip7-players"
      >
        {(player) => (
          <>
            <span className={`flip7-status flip7-status--${player.status.toLowerCase()}`}>{STATUS[player.status]}</span>
            <span className="tg-player__info">
              <b>{player.roundScore}</b> · {view.phase === 'ROUND_END' ? player.total : player.total + player.roundScore} pts
            </span>
            <PlayerCards player={player} />
          </>
        )}
      </PlayerStrip>

      <Notice
        table={table}
        view={view}
        prompt={
          choosing
            ? `« ${SPECIAL_LABELS[view.pending!.special]} » : touche le joueur qui la reçoit.`
            : 'Une carte de plus, ou tu t’arrêtes ?'
        }
      />

      <div className="tg-actions flip7-actions">
        <button type="button" className="btn btn--primary" disabled={!myTurn || choosing} onClick={() => act({ type: 'HIT' })}>
          Encore une
        </button>
        <button type="button" className="btn btn--secondary" disabled={!myTurn || choosing || !canStay} onClick={() => act({ type: 'STAY' })}>
          Je m’arrête{canStay && me.status === 'IN' ? ` à ${me.roundScore}` : ''}
        </button>
      </div>

      {view.phase === 'ROUND_END' && (
        <ScoreSheet
          key={view.round}
          table={table}
          view={view}
          title={`Fin de la manche ${view.round}`}
          rows={ranking.map((p) => ({
            id: p.id,
            gain: `+${p.roundScore}`,
            total: `${p.total} / ${FLIP7_TARGET_SCORE}`,
            detail: STATUS[p.status],
          }))}
          onNextRound={() => act({ type: 'NEXT_ROUND' })}
        />
      )}
    </>
  );
}
