import type { ReactNode } from 'react';
import type { TableState } from '@district-noir/shared';
import { seatColor, seatName } from '../seats';

type PlayerStripProps<P extends { id: string }> = {
  table: TableState;
  players: P[];
  activeIds: string[];
  children: (player: P) => ReactNode;
  /** Joueurs qu'on peut toucher, par exemple pour désigner une cible. */
  selectable?: string[];
  onSelect?: (id: string) => void;
  className?: string;
};

/** Rangée des joueurs ; celui dont c'est le tour est éclairé. */
export function PlayerStrip<P extends { id: string }>({
  table,
  players,
  activeIds,
  children,
  selectable = [],
  onSelect,
  className = '',
}: PlayerStripProps<P>) {
  return (
    <ul className={`tg-players ${className}`}>
      {players.map((player) => {
        const classes = ['tg-player'];
        if (activeIds.includes(player.id)) classes.push('tg-player--active');
        if (selectable.includes(player.id)) classes.push('tg-player--selectable');
        const content = (
          <>
            <span className="tg-player__name">
              <span className="tg-seat__dot" style={{ background: seatColor(table, player.id) }} />
              <span>{seatName(table, player.id)}</span>
            </span>
            {children(player)}
          </>
        );
        return (
          <li key={player.id} className="tg-players__item">
            {selectable.includes(player.id) ? (
              <button type="button" className={classes.join(' ')} onClick={() => onSelect?.(player.id)}>
                {content}
              </button>
            ) : (
              <div className={classes.join(' ')}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
