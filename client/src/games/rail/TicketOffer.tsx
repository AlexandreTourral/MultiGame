import { useState } from 'react';
import type { RailView } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { TicketCard } from './TicketCard';

type TicketOfferProps = { offer: NonNullable<RailView['offer']>; onKeep: (ids: number[]) => void };

export function TicketOffer({ offer, onKeep }: TicketOfferProps) {
  const [chosen, setChosen] = useState<number[]>([]);
  const min = Math.min(offer.min, offer.tickets.length);
  const toggle = (id: number) => setChosen((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  return (
    <Sheet title="Tes destinations">
      <p className="sheet__text">
        Garde au moins {min} billet{min > 1 ? 's' : ''}. Relie les deux villes pour gagner les points, sinon tu les perds.
      </p>
      {offer.tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} chosen={chosen.includes(ticket.id)} onClick={() => toggle(ticket.id)} />
      ))}
      <button type="button" className="btn btn--primary" disabled={chosen.length < min} onClick={() => onKeep(chosen)}>
        {chosen.length > 0 ? `Garder ${chosen.length} billet${chosen.length > 1 ? 's' : ''}` : 'Choisis tes billets'}
      </button>
    </Sheet>
  );
}
