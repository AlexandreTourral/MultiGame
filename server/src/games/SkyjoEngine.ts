import type { SkyjoAction, SkyjoSlot, SkyjoStep, SkyjoView } from '../../../shared/src/types/games/skyjo';
import { SKYJO_COLUMNS, SKYJO_END_SCORE } from '../../../shared/src/tableGames';
import { EnginePlayer, TableEngine, leaders, refuse, shuffle } from '../tables/TableEngine';

type Slot = { value: number; up: boolean } | null;
interface Seat {
  id: string;
  grid: Slot[];
  total: number;
  roundScore: number | null;
  doubled: boolean;
}

const GRID_SIZE = 12;

function buildDeck(): number[] {
  const deck: number[] = [];
  const add = (value: number, count: number) => deck.push(...Array<number>(count).fill(value));
  add(-2, 5);
  add(-1, 10);
  add(0, 15);
  for (let value = 1; value <= 12; value++) add(value, 10);
  return shuffle(deck);
}

const sumUp = (grid: Slot[]) => grid.reduce((sum, s) => sum + (s?.up ? s.value : 0), 0);

export class SkyjoEngine extends TableEngine {
  private seats: Seat[];
  private deck: number[] = [];
  private discard: number[] = [];
  private round = 0;
  private step: SkyjoStep = 'REVEAL';
  private currentId: string | null = null;
  private closerId: string | null = null;
  private held: number | null = null;

  constructor(players: EnginePlayer[]) {
    super(players);
    this.seats = players.map((p) => ({ id: p.id, grid: [], total: 0, roundScore: null, doubled: false }));
    this.startRound();
  }

  private startRound() {
    this.round++;
    this.deck = buildDeck();
    for (const seat of this.seats) {
      seat.grid = this.deck.splice(0, GRID_SIZE).map((value) => ({ value, up: false }));
      seat.roundScore = null;
      seat.doubled = false;
    }
    this.discard = [this.deck.pop()!];
    this.step = 'REVEAL';
    this.currentId = null;
    this.held = null;
    this.say(`Manche ${this.round} : chacun retourne 2 cartes.`);
  }

  waitingFor(): string[] {
    if (this.isOver() || this.step === 'ROUND_END') return [];
    if (this.step === 'REVEAL') return this.seats.filter((s) => this.revealed(s) < 2).map((s) => s.id);
    return this.currentId ? [this.currentId] : [];
  }

  private revealed(seat: Seat): number {
    return seat.grid.filter((s) => s?.up).length;
  }

  private seat(id: string): Seat {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  act(playerId: string, raw: unknown) {
    const action = raw as SkyjoAction;
    if (action.type === 'NEXT_ROUND') {
      if (this.step !== 'ROUND_END' || this.isOver()) refuse('La manche n’est pas finie.');
      return this.startRound();
    }
    if (!this.waitingFor().includes(playerId)) refuse('Ce n’est pas ton tour.');
    const seat = this.seat(playerId);
    switch (action.type) {
      case 'REVEAL':
        return this.reveal(seat, action.slot);
      case 'DRAW_DECK':
        this.expect('DRAW');
        this.held = this.draw();
        this.step = 'PLACE_DECK';
        return;
      case 'TAKE_DISCARD':
        this.expect('DRAW');
        this.held = this.discard.pop()!;
        this.step = 'PLACE_DISCARD';
        return;
      case 'SWAP':
        this.expect('PLACE_DECK', 'PLACE_DISCARD');
        return this.swap(seat, action.slot);
      case 'DISCARD':
        this.expect('PLACE_DECK');
        this.discard.push(this.held!);
        this.held = null;
        this.step = 'FLIP';
        return;
      case 'FLIP': {
        this.expect('FLIP');
        const slot = this.hiddenSlot(seat, action.slot);
        slot.up = true;
        this.say(`${this.name(seat.id)} retourne un ${slot.value}.`);
        return this.endTurn(seat);
      }
      default:
        refuse('Action inconnue.');
    }
  }

  private expect(...steps: SkyjoStep[]) {
    if (!steps.includes(this.step)) refuse('Ce coup n’est pas possible maintenant.');
  }

  private hiddenSlot(seat: Seat, index: number): { value: number; up: boolean } {
    const slot = seat.grid[index];
    if (!slot || slot.up) return refuse('Choisis une carte face cachée.');
    return slot;
  }

  private reveal(seat: Seat, index: number) {
    this.expect('REVEAL');
    this.hiddenSlot(seat, index).up = true;
    if (this.waitingFor().length > 0) return;
    this.step = 'DRAW';
    if (this.closerId) {
      this.currentId = this.closerId;
      this.closerId = null;
    } else {
      this.currentId = leaders(Object.fromEntries(this.seats.map((s) => [s.id, sumUp(s.grid)])))[0];
    }
    this.say(`${this.name(this.currentId)} commence.`);
  }

  private draw(): number {
    if (this.deck.length === 0) {
      const top = this.discard.pop()!;
      this.deck = shuffle(this.discard);
      this.discard = [top];
    }
    return this.deck.pop()!;
  }

  private swap(seat: Seat, index: number) {
    const slot = seat.grid[index];
    if (!slot) return refuse('Choisis une de tes cartes.');
    const placed = this.held!;
    this.discard.push(slot.value);
    seat.grid[index] = { value: placed, up: true };
    this.held = null;
    this.say(`${this.name(seat.id)} pose un ${placed}.`);
    this.endTurn(seat);
  }

  /** Retire les colonnes de 3 cartes identiques visibles. La carte échangée reste sous la main du suivant. */
  private clearColumns(seat: Seat) {
    for (let col = 0; col < SKYJO_COLUMNS; col++) {
      const indexes = [col, col + SKYJO_COLUMNS, col + 2 * SKYJO_COLUMNS];
      const [a, b, c] = indexes.map((i) => seat.grid[i]);
      if (!a || !b || !c || !a.up || !b.up || !c.up || a.value !== b.value || b.value !== c.value) continue;
      indexes.forEach((i) => (seat.grid[i] = null));
      this.discard.splice(Math.max(0, this.discard.length - 1), 0, a.value, b.value, c.value);
      this.say(`${this.name(seat.id)} retire une colonne de ${a.value} !`);
    }
  }

  private endTurn(seat: Seat) {
    this.clearColumns(seat);
    if (!this.closerId && seat.grid.every((s) => !s || s.up)) {
      this.closerId = seat.id;
      this.say(`${this.name(seat.id)} a tout retourné : dernier tour pour les autres.`);
    }
    const next = this.seatAfter(seat.id);
    if (next === this.closerId) return this.endRound();
    this.currentId = next;
    this.step = 'DRAW';
  }

  private endRound() {
    for (const seat of this.seats) {
      seat.grid.forEach((s) => s && (s.up = true));
      this.clearColumns(seat);
      seat.roundScore = sumUp(seat.grid);
    }
    const closer = this.seat(this.closerId!);
    const others = this.seats.filter((s) => s !== closer).map((s) => s.roundScore!);
    if (closer.roundScore! > 0 && Math.min(...others) <= closer.roundScore!) {
      closer.roundScore! *= 2;
      closer.doubled = true;
    }
    this.seats.forEach((s) => (s.total += s.roundScore!));
    this.step = 'ROUND_END';
    this.currentId = null;
    this.say(closer.doubled ? `${this.name(closer.id)} n’a pas le plus petit score : points doublés.` : 'Fin de la manche.');
    if (this.seats.some((s) => s.total >= SKYJO_END_SCORE)) {
      this.winnerIds = leaders(Object.fromEntries(this.seats.map((s) => [s.id, -s.total])));
    }
  }

  autoPlay(playerId: string) {
    const seat = this.seat(playerId);
    const hidden = seat.grid.flatMap((s, i) => (s && !s.up ? [i] : []));
    const worst = () => {
      const visible = seat.grid.flatMap((s, i) => (s?.up ? [{ i, value: s.value }] : []));
      return visible.sort((a, b) => b.value - a.value)[0] ?? { i: -1, value: -99 };
    };
    /** Où poser une carte : la pire carte visible si elle est nettement plus haute, sinon une carte cachée. */
    const target = (value: number): number | null => {
      const w = worst();
      if (w.value - value >= 4) return w.i;
      if (value <= 4 && hidden.length > 1) return hidden[0];
      if (w.value > value) return w.i;
      return null;
    };
    switch (this.step) {
      case 'REVEAL':
        return this.act(playerId, { type: 'REVEAL', slot: hidden[Math.floor(Math.random() * hidden.length)] });
      case 'DRAW': {
        const top = this.discard[this.discard.length - 1];
        return this.act(playerId, { type: top <= 3 && target(top) !== null ? 'TAKE_DISCARD' : 'DRAW_DECK' });
      }
      case 'PLACE_DISCARD':
        return this.act(playerId, { type: 'SWAP', slot: target(this.held!) ?? worst().i });
      case 'PLACE_DECK': {
        const slot = target(this.held!);
        return this.act(playerId, slot === null ? { type: 'DISCARD' } : { type: 'SWAP', slot });
      }
      case 'FLIP':
        return this.act(playerId, { type: 'FLIP', slot: hidden[0] });
    }
  }

  viewFor(playerId: string): SkyjoView {
    const hideHeld = this.step === 'PLACE_DECK' && this.currentId !== playerId;
    return {
      ...this.baseView(),
      round: this.round,
      step: this.step,
      currentId: this.currentId,
      closerId: this.closerId,
      players: this.seats.map((s) => ({
        id: s.id,
        grid: s.grid.map((slot): SkyjoSlot => slot && { value: slot.up ? slot.value : null }),
        total: s.total,
        roundScore: s.roundScore,
        doubled: s.doubled,
      })),
      deckCount: this.deck.length,
      discardTop: this.discard[this.discard.length - 1] ?? null,
      held: hideHeld ? null : this.held,
    };
  }
}
