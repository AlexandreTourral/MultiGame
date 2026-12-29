import {
  RAIL_CITIES,
  RAIL_COLORS,
  RAIL_LONGEST_BONUS,
  RAIL_ROUTES,
  RAIL_ROUTE_POINTS,
  RAIL_TICKETS,
  RAIL_TRAINS,
} from '../../../../shared/src/railMap';
import type {
  RailAction,
  RailCard,
  RailColor,
  RailFinalScore,
  RailRoute,
  RailTicket,
  RailView,
} from '../../../../shared/src/types/games/rail';
import { EnginePlayer, TableEngine, refuse, shuffle } from '../../tables/TableEngine';
import { cheapestPath, connects, longestPath } from './network';

const CARDS_PER_COLOR = 12;
const LOCOMOTIVES = 14;
const START_HAND = 4;
const FACE_UP = 5;
const MAX_FACE_UP_LOCOS = 2;
const TICKETS_DRAWN = 3;
/** En dessous de ce nombre de joueurs, une seule des deux voies d'une double route est ouverte. */
const DOUBLE_ROUTE_PLAYERS = 4;
const LAST_TURN_TRAINS = 2;

type Hand = Record<RailCard, number>;
interface Seat {
  id: string;
  trains: number;
  hand: Hand;
  tickets: RailTicket[];
  score: number;
  final: RailFinalScore | null;
}

const cityName = (id: string) => RAIL_CITIES.find((c) => c.id === id)!.name;
const count = (hand: Hand) => Object.values(hand).reduce((a, b) => a + b, 0);

export class RailEngine extends TableEngine {
  private seats: Seat[];
  private deck: RailCard[];
  private discard: RailCard[] = [];
  private faceUp: RailCard[] = [];
  private ticketDeck = shuffle([...RAIL_TICKETS]);
  private offers = new Map<string, { tickets: RailTicket[]; min: number }>();
  private claimed: Record<number, string> = {};
  private phase: RailView['phase'] = 'TICKETS';
  private currentId: string;
  private secondDraw = false;
  /** Tours restants une fois la fin déclenchée. */
  private turnsLeft: number | null = null;

  constructor(players: EnginePlayer[]) {
    super(players);
    this.deck = shuffle([
      ...RAIL_COLORS.flatMap((color) => Array<RailCard>(CARDS_PER_COLOR).fill(color)),
      ...Array<RailCard>(LOCOMOTIVES).fill('loco'),
    ]);
    this.seats = players.map((p) => {
      const hand = Object.fromEntries([...RAIL_COLORS, 'loco'].map((c) => [c, 0])) as Hand;
      for (let i = 0; i < START_HAND; i++) hand[this.deck.pop()!]++;
      this.offers.set(p.id, { tickets: this.ticketDeck.splice(0, TICKETS_DRAWN), min: 2 });
      return { id: p.id, trains: RAIL_TRAINS, hand, tickets: [], score: 0, final: null };
    });
    this.refillFaceUp();
    this.currentId = players[Math.floor(Math.random() * players.length)].id;
    this.say('Choisis au moins 2 billets de destination.');
  }

  waitingFor(): string[] {
    if (this.isOver()) return [];
    return this.phase === 'TICKETS' ? [...this.offers.keys()] : [this.currentId];
  }

  private seat(id: string): Seat {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  private routesOf(id: string): RailRoute[] {
    return RAIL_ROUTES.filter((r) => this.claimed[r.id] === id);
  }

  private drawFromDeck(): RailCard | null {
    if (this.deck.length === 0) {
      this.deck = shuffle(this.discard);
      this.discard = [];
    }
    return this.deck.pop() ?? null;
  }

  /** Complète les 5 cartes visibles, et les remplace toutes si 3 locomotives apparaissent. */
  private refillFaceUp() {
    for (let attempt = 0; attempt < 10; attempt++) {
      while (this.faceUp.length < FACE_UP) {
        const card = this.drawFromDeck();
        if (!card) return;
        this.faceUp.push(card);
      }
      if (this.faceUp.filter((c) => c === 'loco').length <= MAX_FACE_UP_LOCOS) return;
      this.discard.push(...this.faceUp.splice(0));
    }
  }

  act(playerId: string, raw: unknown) {
    const action = raw as RailAction;
    if (!this.waitingFor().includes(playerId)) refuse('Ce n’est pas ton tour.');
    const seat = this.seat(playerId);
    if (action.type === 'KEEP_TICKETS') return this.keepTickets(seat, action.ids);
    if (this.offers.has(playerId)) refuse('Choisis d’abord tes billets.');
    if (action.type === 'DRAW_CARD') return this.drawCard(seat, action.slot);
    if (this.secondDraw) refuse('Prends ta deuxième carte.');
    switch (action.type) {
      case 'DRAW_TICKETS':
        if (this.ticketDeck.length === 0) refuse('Il n’y a plus de billets.');
        this.offers.set(playerId, { tickets: this.ticketDeck.splice(0, TICKETS_DRAWN), min: 1 });
        this.say(`${this.name(playerId)} pioche des billets.`);
        return;
      case 'CLAIM':
        return this.claim(seat, action);
      case 'PASS':
        if (this.canDrawCard() || this.ticketDeck.length > 0 || this.claimOptions(seat).length > 0) refuse('Tu as encore un coup possible.');
        this.say(`${this.name(playerId)} passe.`);
        return this.endTurn(seat);
      default:
        refuse('Action inconnue.');
    }
  }

  private keepTickets(seat: Seat, ids: number[]) {
    const offer = this.offers.get(seat.id);
    if (!offer) return refuse('Pas de billets à choisir.');
    const kept = offer.tickets.filter((t) => Array.isArray(ids) && ids.includes(t.id));
    if (kept.length < Math.min(offer.min, offer.tickets.length)) refuse(`Garde au moins ${offer.min} billet${offer.min > 1 ? 's' : ''}.`);
    seat.tickets.push(...kept);
    this.ticketDeck.unshift(...offer.tickets.filter((t) => !kept.includes(t)));
    this.offers.delete(seat.id);
    if (this.phase === 'PLAY') {
      this.say(`${this.name(seat.id)} garde ${kept.length} billet${kept.length > 1 ? 's' : ''}.`);
      return this.endTurn(seat);
    }
    if (this.offers.size > 0) return;
    // Les billets rejetés au départ sont mélangés : personne ne doit deviner la suite
    shuffle(this.ticketDeck);
    this.phase = 'PLAY';
    this.say(`${this.name(this.currentId)} commence.`);
  }

  private canDrawCard(): boolean {
    const visible = this.secondDraw ? this.faceUp.filter((c) => c !== 'loco') : this.faceUp;
    return this.deck.length + this.discard.length + visible.length > 0;
  }

  private drawCard(seat: Seat, slot: number | null) {
    let card: RailCard | null;
    if (slot === null) {
      card = this.drawFromDeck();
      if (!card) return refuse('La pioche est vide.');
      this.say(`${this.name(seat.id)} pioche une carte.`);
    } else {
      card = this.faceUp[slot];
      if (!card) return refuse('Cette carte n’est plus là.');
      if (this.secondDraw && card === 'loco') refuse('Pas de locomotive visible en deuxième carte.');
      this.faceUp.splice(slot, 1, ...([this.drawFromDeck()].filter(Boolean) as RailCard[]));
      this.refillFaceUp();
      this.say(`${this.name(seat.id)} prend une carte visible.`);
    }
    seat.hand[card]++;
    if (this.secondDraw || (slot !== null && card === 'loco')) return this.endTurn(seat);
    this.secondDraw = true;
    if (!this.canDrawCard()) this.endTurn(seat);
  }

  private isOpen(route: RailRoute, playerId: string): boolean {
    if (this.claimed[route.id]) return false;
    if (route.side === 0) return true;
    const twin = RAIL_ROUTES.find((r) => r !== route && r.from === route.from && r.to === route.to)!;
    const owner = this.claimed[twin.id];
    return !owner || (owner !== playerId && this.players.length >= DOUBLE_ROUTE_PLAYERS);
  }

  private claim(seat: Seat, { routeId, color, locos }: Extract<RailAction, { type: 'CLAIM' }>) {
    const route = RAIL_ROUTES.find((r) => r.id === routeId);
    if (!route) return refuse('Route inconnue.');
    if (!this.isOpen(route, seat.id)) refuse('Cette route n’est plus disponible.');
    if (seat.trains < route.length) refuse('Il ne te reste pas assez de wagons.');
    if (!(color in seat.hand) || !Number.isInteger(locos) || locos < 0 || locos > route.length) refuse('Paiement incorrect.');
    if (color !== 'loco' && route.color && route.color !== color) refuse('Cette route demande une autre couleur.');
    const jokers = color === 'loco' ? route.length : locos;
    const plain = route.length - jokers;
    if (seat.hand.loco < jokers || (color !== 'loco' && seat.hand[color] < plain)) refuse('Il te manque des cartes.');

    seat.hand.loco -= jokers;
    if (color !== 'loco') seat.hand[color] -= plain;
    this.discard.push(...Array<RailCard>(jokers).fill('loco'), ...Array<RailCard>(plain).fill(color));
    seat.trains -= route.length;
    seat.score += RAIL_ROUTE_POINTS[route.length];
    this.claimed[route.id] = seat.id;
    this.refillFaceUp();
    this.say(`${this.name(seat.id)} relie ${cityName(route.from)} et ${cityName(route.to)} : +${RAIL_ROUTE_POINTS[route.length]}.`);
    this.endTurn(seat);
  }

  private endTurn(seat: Seat) {
    this.secondDraw = false;
    if (this.turnsLeft !== null) this.turnsLeft--;
    else if (seat.trains <= LAST_TURN_TRAINS) {
      this.turnsLeft = this.players.length;
      this.say(`${this.name(seat.id)} n’a presque plus de wagons : dernier tour !`);
    }
    if (this.turnsLeft === 0) return this.finish();
    this.currentId = this.seatAfter(seat.id);
  }

  private finish() {
    const paths = new Map(this.seats.map((s) => [s.id, longestPath(this.routesOf(s.id))]));
    const longest = Math.max(...paths.values());
    for (const seat of this.seats) {
      const tickets = this.ticketStatus(seat);
      const longestBonus = longest > 0 && paths.get(seat.id) === longest ? RAIL_LONGEST_BONUS : 0;
      const ticketPoints = tickets.reduce((sum, t) => sum + (t.done ? t.ticket.points : -t.ticket.points), 0);
      const total = seat.score + ticketPoints + longestBonus;
      seat.final = { routes: seat.score, tickets, longestPath: paths.get(seat.id)!, longestBonus, total };
    }
    this.phase = 'OVER';
    // Égalité : le plus de billets réussis, puis le plus long chemin
    const rank = (s: Seat) => s.final!.total * 10_000 + s.final!.tickets.filter((t) => t.done).length * 100 + s.final!.longestPath;
    const best = Math.max(...this.seats.map(rank));
    this.winnerIds = this.seats.filter((s) => rank(s) === best).map((s) => s.id);
    this.say('Fin de la partie.');
  }

  private ticketStatus(seat: Seat) {
    const routes = this.routesOf(seat.id);
    return seat.tickets.map((ticket) => ({ ticket, done: connects(routes, ticket.from, ticket.to) }));
  }

  /** Meilleur paiement possible pour une route : le moins de locomotives. */
  private payment(seat: Seat, route: RailRoute): { color: RailCard; locos: number } | null {
    const colors: RailColor[] = route.color ? [route.color] : [...RAIL_COLORS];
    const color = colors.sort((a, b) => seat.hand[b] - seat.hand[a])[0];
    const locos = Math.max(0, route.length - seat.hand[color]);
    if (locos > seat.hand.loco) return null;
    return { color: locos === route.length ? 'loco' : color, locos };
  }

  private claimOptions(seat: Seat): { route: RailRoute; pay: { color: RailCard; locos: number } }[] {
    return RAIL_ROUTES.flatMap((route) => {
      const pay = route.length <= seat.trains && this.isOpen(route, seat.id) ? this.payment(seat, route) : null;
      return pay ? [{ route, pay }] : [];
    });
  }

  autoPlay(playerId: string) {
    const seat = this.seat(playerId);
    const offer = this.offers.get(playerId);
    const cost = (r: RailRoute) => (this.claimed[r.id] === playerId ? 0 : this.isOpen(r, playerId) ? r.length : Infinity);
    if (offer) {
      const effort = (t: RailTicket) => cheapestPath(t.from, t.to, cost)?.reduce((sum, r) => sum + cost(r), 0) ?? 99;
      const sorted = [...offer.tickets].sort((a, b) => effort(a) - effort(b));
      return this.act(playerId, { type: 'KEEP_TICKETS', ids: sorted.slice(0, offer.min).map((t) => t.id) });
    }
    // Routes qu'il reste à prendre pour finir ses billets, le plus précieux d'abord
    const open = this.ticketStatus(seat).filter((t) => !t.done).sort((a, b) => b.ticket.points - a.ticket.points);
    const wanted = open.flatMap(({ ticket }) => (cheapestPath(ticket.from, ticket.to, cost) ?? []).filter((r) => cost(r) > 0));
    if (!this.secondDraw) {
      const options = this.claimOptions(seat);
      const useful = options.filter((o) => wanted.includes(o.route)).sort((a, b) => b.route.length - a.route.length)[0];
      const spare = options.sort((a, b) => b.route.length - a.route.length)[0];
      const choice = useful ?? (wanted.length === 0 || this.turnsLeft !== null || count(seat.hand) > 25 ? spare : undefined);
      if (choice) return this.act(playerId, { type: 'CLAIM', routeId: choice.route.id, ...choice.pay });
      if (!this.canDrawCard()) {
        return this.act(playerId, { type: this.ticketDeck.length > 0 ? 'DRAW_TICKETS' : 'PASS' });
      }
    }
    const colors = new Set(wanted.map((r) => r.color));
    const slot = this.faceUp.findIndex((c) => c !== 'loco' && colors.has(c));
    const blind = this.deck.length + this.discard.length > 0;
    const any = this.faceUp.findIndex((c) => !this.secondDraw || c !== 'loco');
    this.act(playerId, { type: 'DRAW_CARD', slot: slot >= 0 ? slot : blind ? null : any });
  }

  viewFor(playerId: string): RailView {
    const me = this.seat(playerId);
    return {
      ...this.baseView(),
      phase: this.phase,
      currentId: this.phase === 'PLAY' ? this.currentId : null,
      players: this.seats.map((s) => ({
        id: s.id,
        trains: s.trains,
        cardCount: count(s.hand),
        ticketCount: s.tickets.length,
        score: s.final?.total ?? s.score,
        final: s.final,
      })),
      claimed: this.claimed,
      faceUp: this.faceUp,
      deckCount: this.deck.length + this.discard.length,
      ticketsLeft: this.ticketDeck.length,
      hand: me.hand,
      tickets: this.ticketStatus(me),
      offer: this.offers.get(playerId) ?? null,
      secondDraw: this.secondDraw && this.currentId === playerId,
      lastTurn: this.turnsLeft !== null,
    };
  }
}
