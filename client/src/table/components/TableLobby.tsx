import type { ComponentType } from 'react';
import type { TableState } from '@district-noir/shared';
import { TABLE_GAMES } from '@district-noir/shared';
import { useInvite } from '../../hooks/useInvite';
import { seatColor } from '../seats';
import type { SettingsProps } from '../types';
import { addBot, leaveTable, removeBot, setTableOptions, startTable } from '../useTableSocket';

type TableLobbyProps = { table: TableState; Settings?: ComponentType<SettingsProps>; errorMessage: string | null };

/** Salon d'attente : qui est là, l'invitation, et les places confiées à l'ordinateur. */
export function TableLobby({ table, Settings, errorMessage }: TableLobbyProps) {
  const { title, minPlayers, maxPlayers } = TABLE_GAMES[table.gameId];
  const { notice, invite, copyCode } = useInvite(title, `/${table.gameId}`, table.code);
  const isHost = table.hostId === table.myId;
  const host = table.seats.find((s) => s.id === table.hostId);
  const missing = minPlayers - table.seats.length;

  return (
    <main className="screen lobby">
      <button type="button" className="back-link" onClick={leaveTable}>
        ← Quitter la partie
      </button>
      <div className="lobby__content tg-lobby">
        <h1 className="title title--screen">{title}</h1>
        <div className="ticket">
          <span>Code de la partie</span>
          <strong>{table.code}</strong>
        </div>
        <div className="tg-lobby__invite">
          <button type="button" className="btn btn--secondary" onClick={invite}>
            Inviter
          </button>
          <button type="button" className="btn btn--secondary" onClick={copyCode}>
            Copier le code
          </button>
        </div>
        <ul className="tg-lobby__seats" aria-label="Joueurs">
          {table.seats.map((seat) => (
            <li key={seat.id} className="tg-seat">
              <span className="tg-seat__dot" style={{ background: seatColor(table, seat.id) }} />
              <span className="tg-seat__name">{seat.name}</span>
              <span className="tg-seat__role">
                {seat.isBot ? 'Ordinateur' : seat.id === table.myId ? 'Toi' : seat.connected ? '' : 'Déconnecté'}
              </span>
              {seat.isBot && isHost && (
                <button type="button" className="text-button" onClick={() => removeBot(seat.id)} aria-label={`Retirer ${seat.name}`}>
                  Retirer
                </button>
              )}
            </li>
          ))}
          {isHost && table.seats.length < maxPlayers && (
            <li>
              <button type="button" className="tg-seat tg-seat--add" onClick={addBot}>
                + Ajouter l’ordinateur
              </button>
            </li>
          )}
        </ul>
        {Settings && <Settings options={table.options} onChange={isHost ? (options) => setTableOptions(table.gameId, options) : undefined} />}
        {isHost ? (
          <button type="button" className="btn btn--primary" onClick={startTable} disabled={missing > 0}>
            {missing > 1 ? `Il manque ${missing} joueurs` : missing > 0 ? 'En attente d’un autre joueur' : `Commencer à ${table.seats.length}`}
          </button>
        ) : (
          <p className="lobby__notice">{host?.name} va lancer la partie.</p>
        )}
        <p className="lobby__notice" role="status">
          {errorMessage ?? notice ?? `De ${minPlayers} à ${maxPlayers} joueurs`}
        </p>
      </div>
    </main>
  );
}
