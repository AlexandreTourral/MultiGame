import type { PresagesPlayer, PresagesView, TableState } from '@district-noir/shared';
import { PRESAGES_ROUNDS_TO_WIN } from '@district-noir/shared';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { fromMySeat } from '../../table/seats';
import { PresagesCard } from './PresagesCard';

type PresagesTableProps = {
  table: TableState;
  view: PresagesView;
  selectable: string[];
  onSelect: (id: string) => void;
  onInspect: (value: number) => void;
};

const TEAM_NAMES = ['Soleil', 'Lune', 'Étoile'];

/** Les joueurs, leur équipe et la carte posée devant chacun. */
export function PresagesTable({ table, view, selectable, onSelect, onInspect }: PresagesTableProps) {
  const players = fromMySeat(view.players, table.myId);
  const choosing = selectable.length > 0;

  const slot = (player: PresagesPlayer) => {
    const played = view.played.find((p) => p.ownerId === player.id);
    if (!played) return <span className="tg-card tg-card--empty" />;
    const won = view.trickWinnerId === player.id;
    return (
      <span className={`presages-slot ${played.fate === 'DISCARDED' ? 'presages-slot--discarded' : ''} ${won ? 'presages-slot--won' : ''}`}>
        <PresagesCard key={played.value} value={played.value} onClick={choosing ? undefined : () => onInspect(played.value)} />
        {played.fate && <em>{won ? 'Gagne' : played.fate === 'DISCARDED' ? 'Défaussée' : 'Reprise'}</em>}
      </span>
    );
  };

  return (
    <PlayerStrip
      table={table}
      players={players}
      activeIds={view.waitingFor}
      selectable={selectable}
      onSelect={onSelect}
      className={`presages-players presages-players--${players.length}`}
    >
      {(player) => (
        <>
          <span className="presages-seat">
            <span className={`presages-team presages-team--${player.team}`}>
              {TEAM_NAMES[player.team]}
              <span aria-label={`${player.wins} manche${player.wins > 1 ? 's' : ''} gagnée${player.wins > 1 ? 's' : ''}`}>
                {'●'.repeat(player.wins)}
                {'○'.repeat(PRESAGES_ROUNDS_TO_WIN - player.wins)}
              </span>
            </span>
            <span className="presages-count" aria-label={`${player.cardCount} carte${player.cardCount > 1 ? 's' : ''} en main`}>
              {player.cardCount}
            </span>
          </span>
          {slot(player)}
        </>
      )}
    </PlayerStrip>
  );
}
