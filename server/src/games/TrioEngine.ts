import type { TrioAction, TrioCard, TrioRules, TrioView } from '../../../shared/src/types/games/trio';
import { TRIO_MAX_VALUE, readTrioRules, trioLinks, trioWins } from '../../../shared/src/trioRules';
import { EnginePlayer, TableEngine, pick, refuse, shuffle } from '../tables/TableEngine';

interface Card {
  id: number;
  value: number;
}

interface Seat {
  id: string;
  team: number;
  hand: Card[];
  trios: number[];
  /** Réponse à l'échange entre partenaires ; `undefined` tant qu'on l'attend. */
  offer?: Card | null;
}

/** Une carte qu'on peut dévoiler maintenant, et l'action qui le fait. */
type Option = { card: Card; action: TrioAction; ownerId: string | null };

const COPIES = 3;
/** Cartes en main selon le nombre de joueurs ; le reste va au centre. */
const HAND_SIZE: Record<number, number> = { 3: 9, 4: 7, 5: 6, 6: 5 };
const TEAM_PLAYERS = [4, 6];
const MISS_MS = 3200;
const TRIO_MS = 2400;
/** Chance que l'ordinateur se souvienne d'une carte déjà vue. */
const BOT_MEMORY = 0.7;

export class TrioEngine extends TableEngine {
  private readonly rules: TrioRules;
  private readonly seats: Seat[];
  private middle: (Card | null)[];
  private phase: TrioView['phase'] = 'PLAY';
  private currentId: string;
  private revealed: Card[] = [];
  /** Cartes déjà montrées à toute la table, pour la mémoire de l'ordinateur. */
  private seen = new Set<number>();
  private showUntil: number | null = null;

  constructor(players: EnginePlayer[], options?: unknown) {
    super(players);
    const wanted = readTrioRules(options);
    const count = players.length;
    this.rules = { ...wanted, teams: wanted.teams && TEAM_PLAYERS.includes(count) };
    const values = Array.from({ length: TRIO_MAX_VALUE * COPIES }, (_, i) => 1 + (i % TRIO_MAX_VALUE));
    const deck = shuffle(values).map((value, id) => ({ id, value }));
    const size = this.rules.teams ? deck.length / count : HAND_SIZE[count];
    this.seats = players.map((p, i) => ({
      id: p.id,
      team: this.rules.teams ? i % (count / 2) : i,
      hand: sorted(deck.splice(0, size)),
      trios: [],
    }));
    this.middle = deck;
    this.currentId = pick(players).id;
    this.say(
      wanted.teams && !this.rules.teams
        ? `Pas d’équipes à ${count} : chacun pour soi. ${this.name(this.currentId)} commence.`
        : `${this.name(this.currentId)} commence.`,
    );
    if (this.rules.teams) this.openSwap(this.seats);
  }

  private seat(id: string): Seat {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  private partner(seat: Seat): Seat {
    return this.seats.find((s) => s.team === seat.team && s !== seat)!;
  }

  waitingFor(): string[] {
    if (this.isOver() || this.phase === 'SHOW') return [];
    if (this.phase === 'SWAP') return this.seats.filter((s) => s.offer === undefined).map((s) => s.id);
    return [this.currentId];
  }

  get deadline(): number | null {
    return this.isOver() ? null : this.showUntil;
  }

  act(playerId: string, raw: unknown) {
    const action = raw as TrioAction;
    if (!this.waitingFor().includes(playerId)) refuse('Ce n’est pas ton tour.');
    if (this.phase === 'SWAP') {
      if (action.type !== 'SWAP') return refuse('Choisis d’abord la carte à échanger.');
      return this.answerSwap(this.seat(playerId), action.index);
    }
    if (action.type !== 'REVEAL' && action.type !== 'REVEAL_MIDDLE') return refuse('Action inconnue.');
    const option = this.options().find(({ action: a }) =>
      action.type === 'REVEAL'
        ? a.type === 'REVEAL' && a.targetId === action.targetId && a.end === action.end
        : a.type === 'REVEAL_MIDDLE' && a.slot === action.slot,
    );
    if (!option) return refuse('Cette carte ne peut pas être dévoilée.');
    this.reveal(playerId, option);
  }

  /** Cartes que le joueur actif peut dévoiler : les bouts de chaque main et le centre. */
  private options(): Option[] {
    const options: Option[] = [];
    for (const { id, hand } of this.seats) {
      const hidden = hand.filter((c) => !this.revealed.includes(c));
      if (hidden.length === 0) continue;
      options.push({ card: hidden[0], ownerId: id, action: { type: 'REVEAL', targetId: id, end: 'LOW' } });
      options.push({ card: hidden[hidden.length - 1], ownerId: id, action: { type: 'REVEAL', targetId: id, end: 'HIGH' } });
    }
    this.middle.forEach((card, slot) => {
      if (card && !this.revealed.includes(card)) options.push({ card, ownerId: null, action: { type: 'REVEAL_MIDDLE', slot } });
    });
    return options;
  }

  private reveal(playerId: string, { card, action, ownerId }: Option) {
    const who = this.name(playerId);
    this.revealed.push(card);
    this.seen.add(card.id);
    const wanted = this.revealed[0].value;
    if (card.value !== wanted) {
      this.say(`${who} cherchait un ${wanted} et tombe sur un ${card.value}.`);
      return this.show(MISS_MS);
    }
    if (this.revealed.length === COPIES) {
      this.say(`Trio de ${wanted} pour ${who} !`);
      return this.show(TRIO_MS);
    }
    const from =
      action.type !== 'REVEAL'
        ? 'au centre'
        : `: la plus ${action.end === 'LOW' ? 'petite' : 'grande'} carte de ${ownerId === playerId ? 'sa main' : this.name(ownerId!)}`;
    this.say(`${who} dévoile un ${card.value} ${from}.`);
  }

  private show(ms: number) {
    this.phase = 'SHOW';
    this.showUntil = Date.now() + ms;
  }

  onDeadline() {
    if (this.phase !== 'SHOW') return;
    this.phase = 'PLAY';
    this.showUntil = null;
    const [first] = this.revealed;
    const won = this.revealed.length === COPIES && this.revealed.every((c) => c.value === first.value);
    const seat = this.seat(this.currentId);
    if (won) {
      const kept = (c: Card | null) => c !== null && !this.revealed.includes(c);
      for (const s of this.seats) s.hand = s.hand.filter(kept);
      this.middle = this.middle.map((c) => (kept(c) ? c : null));
      const team = this.seats.filter((s) => s.team === seat.team);
      for (const s of team) s.trios.push(first.value);
      if (trioWins(seat.trios, this.rules.mode)) {
        this.winnerIds = team.map((s) => s.id);
        this.revealed = [];
        return;
      }
    }
    this.revealed = [];
    this.currentId = this.seatAfter(this.currentId);
    if (won && this.rules.teams) this.openSwap(this.seats.filter((s) => s.team !== seat.team));
  }

  /** Propose l'échange aux équipes dont les deux partenaires ont encore des cartes. */
  private openSwap(invited: Seat[]) {
    for (const seat of this.seats) {
      const able = invited.includes(seat) && seat.hand.length > 0 && this.partner(seat).hand.length > 0;
      seat.offer = able ? undefined : null;
    }
    if (this.waitingForSwap()) this.phase = 'SWAP';
  }

  private waitingForSwap(): boolean {
    return this.seats.some((s) => s.offer === undefined);
  }

  private answerSwap(seat: Seat, index: number | null) {
    if (index !== null && (!Number.isInteger(index) || !seat.hand[index])) refuse('Choisis une carte de ta main.');
    seat.offer = index === null ? null : seat.hand[index];
    const partner = this.partner(seat);
    if (partner.offer !== undefined && seat.offer && partner.offer) {
      const [mine, theirs] = [seat.offer, partner.offer];
      seat.hand = sorted([...seat.hand.filter((c) => c !== mine), theirs]);
      partner.hand = sorted([...partner.hand.filter((c) => c !== theirs), mine]);
    }
    if (this.waitingForSwap()) return;
    this.phase = 'PLAY';
    this.say(`Échanges terminés. ${this.name(this.currentId)} joue.`);
  }

  autoPlay(playerId: string) {
    const seat = this.seat(playerId);
    if (this.phase === 'SWAP') {
      // Donne la carte qui a le moins de jumelles dans sa main
      const twins = (c: Card) => seat.hand.filter((o) => o.value === c.value).length;
      const lonely = seat.hand.map((c, index) => ({ index, twins: twins(c) })).sort((a, b) => a.twins - b.twins)[0];
      return this.act(playerId, { type: 'SWAP', index: lonely.index });
    }
    this.act(playerId, this.chooseReveal(seat).action);
  }

  private chooseReveal(seat: Seat): Option {
    const options = this.options();
    const isKnown = ({ card, ownerId }: Option) => ownerId === seat.id || (this.seen.has(card.id) && Math.random() < BOT_MEMORY);
    const known = options.filter(isKnown);
    const unknown = options.filter((o) => !known.includes(o));

    if (this.revealed.length > 0) {
      const wanted = this.revealed[0].value;
      const sure = known.find((o) => o.card.value === wanted);
      if (sure) return sure;
      // Un petit numéro se cherche en bas des mains, un grand en haut
      const end = wanted <= TRIO_MAX_VALUE / 2 ? 'LOW' : 'HIGH';
      const likely = unknown.filter((o) => o.action.type === 'REVEAL_MIDDLE' || (o.action.type === 'REVEAL' && o.action.end === end));
      return pick(likely.length > 0 ? likely : unknown.length > 0 ? unknown : options);
    }
    const interest = (o: Option) => {
      const { value } = o.card;
      const useful = this.rules.mode === 'spicy' && trioLinks(value).some((v) => seat.trios.includes(v));
      return known.filter((k) => k.card.value === value).length * 2 + (useful ? 1 : 0) + Math.random();
    };
    const best = known.map((option) => ({ option, score: interest(option) })).sort((a, b) => b.score - a.score)[0];
    if (best && (best.score >= 4 || unknown.length === 0)) return best.option;
    return pick(unknown);
  }

  viewFor(playerId: string): TrioView {
    const show = (card: Card, mine = false): TrioCard => {
      const up = this.revealed.includes(card);
      return { value: up || mine ? card.value : null, up };
    };
    return {
      ...this.baseView(),
      phase: this.phase,
      rules: this.rules,
      currentId: this.currentId,
      players: this.seats.map((s) => ({ id: s.id, team: s.team, trios: s.trios, cards: s.hand.map((c) => show(c, s.id === playerId)) })),
      middle: this.middle.map((c) => c && show(c)),
      revealed: this.revealed.map((c) => c.value),
    };
  }
}

function sorted(cards: Card[]): Card[] {
  return cards.sort((a, b) => a.value - b.value);
}
