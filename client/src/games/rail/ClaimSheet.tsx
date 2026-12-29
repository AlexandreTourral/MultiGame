import type { RailAction, RailCard, RailRoute, RailView } from '@district-noir/shared';
import { RAIL_COLORS, RAIL_ROUTES, RAIL_ROUTE_POINTS } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { RAIL_CARD_STYLES } from './colors';
import { cityById } from './geometry';
import { TrainCard } from './TrainCard';

type Payment = { color: RailCard; locos: number };
const DOUBLE_ROUTE_PLAYERS = 4;

/** Façons de payer la route, celles qui gardent le plus de locomotives d'abord. */
function payments(route: RailRoute, hand: RailView['hand']): Payment[] {
  const locos = hand.loco ?? 0;
  const options: Payment[] = [];
  for (const color of route.color ? [route.color] : RAIL_COLORS) {
    const held = hand[color] ?? 0;
    const jokers = Math.max(0, route.length - held);
    if (held > 0 && jokers <= locos && jokers < route.length) options.push({ color, locos: jokers });
  }
  options.sort((a, b) => a.locos - b.locos);
  if (locos >= route.length) options.push({ color: 'loco', locos: route.length });
  return options;
}

/** Raison pour laquelle je ne peux pas prendre la route maintenant. */
function obstacle(route: RailRoute, view: RailView, myId: string): string | null {
  const twin = RAIL_ROUTES.find((r) => r.id !== route.id && r.from === route.from && r.to === route.to);
  const twinOwner = twin && view.claimed[twin.id];
  if (twinOwner === myId) return 'Tu as déjà l’autre voie.';
  if (twinOwner && view.players.length < DOUBLE_ROUTE_PLAYERS) return 'À 2 ou 3 joueurs, une seule voie est ouverte.';
  if (view.players.find((p) => p.id === myId)!.trains < route.length) return 'Il ne te reste pas assez de wagons.';
  if (payments(route, view.hand).length === 0) return 'Il te manque des cartes.';
  if (view.currentId !== myId) return 'Attends ton tour.';
  if (view.secondDraw) return 'Prends d’abord ta deuxième carte.';
  return null;
}

type ClaimSheetProps = { route: RailRoute; view: RailView; myId: string; act: (action: RailAction) => void; onClose: () => void };

export function ClaimSheet({ route, view, myId, act, onClose }: ClaimSheetProps) {
  const blocked = obstacle(route, view, myId);
  const color = route.color ? RAIL_CARD_STYLES[route.color].name : 'couleur au choix';
  return (
    <Sheet title={`${cityById(route.from).name} – ${cityById(route.to).name}`}>
      <p className="sheet__text">
        {route.length} wagons, {color}. Rapporte {RAIL_ROUTE_POINTS[route.length]} points.
      </p>
      {blocked ? (
        <p className="sheet__text rail-blocked">{blocked}</p>
      ) : (
        payments(route, view.hand).map((pay) => (
          <button
            key={pay.color}
            type="button"
            className="rail-payment"
            onClick={() => {
              act({ type: 'CLAIM', routeId: route.id, ...pay });
              onClose();
            }}
          >
            <span>Payer avec</span>
            {pay.locos < route.length && <TrainCard card={pay.color} count={route.length - pay.locos} />}
            {pay.locos > 0 && <TrainCard card="loco" count={pay.locos} />}
          </button>
        ))
      )}
      <button type="button" className="btn btn--secondary" onClick={onClose}>
        Fermer
      </button>
    </Sheet>
  );
}
