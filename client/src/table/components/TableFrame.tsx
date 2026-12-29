import { useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import type { BaseView, TableState } from '@district-noir/shared';
import { TABLE_GAMES } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { useTableStore } from '../tableStore';
import { leaveTable } from '../useTableSocket';

type TableFrameProps = { table: TableState<BaseView>; Rules: ComponentType<{ options?: unknown }>; children: ReactNode };

/** Cadre commun d'une partie : barre du haut, dernier événement, messages et sortie. */
export function TableFrame({ table, Rules, children }: TableFrameProps) {
  const [sheet, setSheet] = useState<'leave' | 'rules' | null>(null);
  const { error, connected } = useTableStore();
  const absent = table.seats.filter((s) => !s.connected && !s.isBot);
  const status = !connected
    ? 'Connexion perdue, reconnexion…'
    : absent.length > 0
      ? `${absent.map((s) => s.name).join(', ')} : déconnecté, l’ordinateur prend le relais après une minute.`
      : null;

  return (
    <main className={`tg tg--${table.gameId}`}>
      <header className="tg-bar">
        <button type="button" className="tg-bar__button" onClick={() => setSheet('leave')}>
          Quitter
        </button>
        <span className="title tg-bar__title">{TABLE_GAMES[table.gameId].title}</span>
        <button type="button" className="tg-bar__button" onClick={() => setSheet('rules')}>
          Règles
        </button>
      </header>
      {status && (
        <p className="tg-status" role="status">
          {status}
        </p>
      )}
      {children}
      {error && (
        <p className="tg-toast" role="alert">
          {error}
        </p>
      )}
      {sheet === 'leave' && (
        <Sheet title="Quitter la partie ?" role="alertdialog">
          <p className="sheet__text">Tu ne pourras pas revenir. L’ordinateur jouera à ta place pour les autres.</p>
          <button type="button" className="btn btn--primary" onClick={leaveTable}>
            Quitter
          </button>
          <button type="button" className="btn btn--secondary" onClick={() => setSheet(null)}>
            Rester
          </button>
        </Sheet>
      )}
      {sheet === 'rules' && (
        <Sheet title="Comment jouer">
          <div className="tg-rules">
            <Rules options={table.options} />
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setSheet(null)}>
            Reprendre
          </button>
        </Sheet>
      )}
    </main>
  );
}
