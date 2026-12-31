import { useState } from 'react';
import type { ReactNode } from 'react';
import type { BaseView, TableState } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { seatColor, seatName } from '../seats';
import { backToLobby, leaveTable, startTable } from '../useTableSocket';

export type ScoreRow = { id: string; gain?: string; total: string; detail?: ReactNode };

type ScoreSheetProps = {
  table: TableState;
  view: BaseView;
  title: string;
  /** Joueurs du premier au dernier. */
  rows: ScoreRow[];
  onNextRound?: () => void;
  /** Les gagnants forment une équipe. */
  teams?: boolean;
};

function winnerTitle(table: TableState, winnerIds: string[], teams: boolean): string {
  if (teams && winnerIds.includes(table.myId)) return 'Ton équipe a gagné !';
  if (teams) return `${winnerIds.map((id) => seatName(table, id)).join(' et ')} ont gagné`;
  if (winnerIds.length > 1) return 'Égalité !';
  return winnerIds[0] === table.myId ? 'Tu as gagné !' : `${seatName(table, winnerIds[0])} a gagné`;
}

/** Scores de fin de manche ou de partie. On peut les replier pour regarder la table. */
export function ScoreSheet({ table, view, title, rows, onNextRound, teams = false }: ScoreSheetProps) {
  const [folded, setFolded] = useState(false);
  const over = table.phase === 'OVER';

  if (folded) {
    return (
      <button type="button" className="btn btn--primary tg-unfold" onClick={() => setFolded(false)}>
        Voir les scores
      </button>
    );
  }
  return (
    <div className="tg-scores">
      <Sheet title={over ? winnerTitle(table, view.winnerIds, teams) : title}>
        <p className="tg-scores__event">{view.notice.text}</p>
        <ol className="tg-scores__rows">
          {rows.map((row) => (
            <li key={row.id} className={view.winnerIds.includes(row.id) ? 'tg-score tg-score--winner' : 'tg-score'}>
              <span className="tg-seat__dot" style={{ background: seatColor(table, row.id) }} />
              <span className="tg-score__name">
                {seatName(table, row.id)}
                {row.detail && <small>{row.detail}</small>}
              </span>
              {row.gain && <span className="tg-score__gain">{row.gain}</span>}
              <strong className="tg-score__total">{row.total}</strong>
            </li>
          ))}
        </ol>
        {over ? (
          <button type="button" className="btn btn--primary" onClick={startTable}>
            Rejouer
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={onNextRound}>
            Manche suivante
          </button>
        )}
        <button type="button" className="btn btn--secondary" onClick={() => setFolded(true)}>
          Regarder la table
        </button>
        {over && table.hostId === table.myId && (
          <button type="button" className="btn btn--secondary" onClick={backToLobby}>
            Retour au salon
          </button>
        )}
        {over && (
          <button type="button" className="text-button" onClick={leaveTable}>
            Quitter
          </button>
        )}
      </Sheet>
    </div>
  );
}
