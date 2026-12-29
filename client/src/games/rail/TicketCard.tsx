import type { RailTicket } from '@district-noir/shared';
import { RAIL_MAP_SIZE } from '@district-noir/shared';
import { EUROPE_LAND } from './europeLand';
import { cityById } from './geometry';

type TicketCardProps = { ticket: RailTicket; done?: boolean; chosen?: boolean; onClick?: () => void };

/** Billet de destination, avec le trajet situé sur une petite carte. */
export function TicketCard({ ticket, done, chosen, onClick }: TicketCardProps) {
  const from = cityById(ticket.from);
  const to = cityById(ticket.to);
  const className = `rail-ticket${done ? ' rail-ticket--done' : ''}${chosen ? ' rail-ticket--chosen' : ''}`;
  const content = (
    <>
      <svg viewBox={`0 0 ${RAIL_MAP_SIZE.width} ${RAIL_MAP_SIZE.height}`} aria-hidden="true">
        <path d={EUROPE_LAND} />
        <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
        <circle cx={from.x} cy={from.y} r="60" />
        <circle cx={to.x} cy={to.y} r="60" />
      </svg>
      <span className="rail-ticket__cities">
        {from.name}
        <br />
        {to.name}
      </span>
      {done && <span className="rail-ticket__done">Relié</span>}
      <strong>{ticket.points}</strong>
    </>
  );
  return onClick ? (
    <button type="button" className={className} onClick={onClick} aria-pressed={chosen}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
