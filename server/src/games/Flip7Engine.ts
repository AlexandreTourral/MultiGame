import type {
  Flip7Action,
  Flip7Modifier,
  Flip7Player,
  Flip7Special,
  Flip7View,
} from '../../../shared/src/types/games/flip7';
import { FLIP7_BONUS, FLIP7_TARGET_SCORE } from '../../../shared/src/tableGames';
import { EnginePlayer, TableEngine, leaders, pick, refuse, shuffle } from '../tables/TableEngine';

type Card = { kind: 'number'; value: number } | { kind: 'modifier'; value: Flip7Modifier } | { kind: 'special'; value: Flip7Special };

/** Ce qu'il reste à résoudre avant de rendre la main au joueur suivant. */
type Task =
  | { type: 'DEAL'; id: string }
  | { type: 'FLIP3'; id: string; left: number; aside: Flip7Special[] }
  | { type: 'SPECIAL'; byId: string; special: Flip7Special };

const UNIQUE_TO_WIN = 7;
const COPIES_OF_SPECIAL = 3;
const MODIFIERS: Flip7Modifier[] = ['x2', 2, 4, 6, 8, 10];
const SPECIAL_NAMES: Record<Flip7Special, string> = { FREEZE: 'Stop', FLIP3: '3 à la suite', SECOND: 'Seconde chance' };

function buildDeck(): Card[] {
  const deck: Card[] = [{ kind: 'number', value: 0 }];
  for (let value = 1; value <= 12; value++) {
    for (let i = 0; i < value; i++) deck.push({ kind: 'number', value });
  }
  for (const value of MODIFIERS) deck.push({ kind: 'modifier', value });
  for (const value of ['FREEZE', 'FLIP3', 'SECOND'] as const) {
    for (let i = 0; i < COPIES_OF_SPECIAL; i++) deck.push({ kind: 'special', value });
  }
  return shuffle(deck);
}

function scoreOf(seat: Flip7Player): number {
  if (seat.status === 'BUST') return 0;
  let score = seat.numbers.reduce((a, b) => a + b, 0);
  if (seat.modifiers.includes('x2')) score *= 2;
  for (const m of seat.modifiers) if (m !== 'x2') score += m;
  return score + (seat.numbers.length >= UNIQUE_TO_WIN ? FLIP7_BONUS : 0);
}

export class Flip7Engine extends TableEngine {
  private seats: Flip7Player[];
  private deck = buildDeck();
  private used: Card[] = [];
  private round = 0;
  private phase: Flip7View['phase'] = 'PLAY';
  private currentId = '';
  private tasks: Task[] = [];
  private pending: Flip7View['pending'] = null;

  constructor(players: EnginePlayer[]) {
    super(players);
    this.seats = players.map((p) => ({
      id: p.id,
      numbers: [],
      modifiers: [],
      secondChance: false,
      status: 'IN',
      bustOn: null,
      roundScore: 0,
      total: 0,
    }));
    this.startRound();
  }

  private startRound() {
    this.round++;
    for (const seat of this.seats) {
      this.collect(seat);
      Object.assign(seat, { numbers: [], modifiers: [], secondChance: false, status: 'IN', bustOn: null, roundScore: 0 });
    }
    const dealer = this.players[(this.round - 1) % this.players.length].id;
    // Le donneur se sert en dernier et joue en dernier
    this.currentId = dealer;
    this.phase = 'PLAY';
    this.tasks = this.seats.map((_, i) => ({ type: 'DEAL', id: this.seatAfter(dealer, i + 1) }));
    this.say(`Manche ${this.round} : une carte chacun.`);
    this.run();
  }

  /** Range les cartes d'un joueur dans les cartes usées, remélangées quand la pioche est vide. */
  private collect(seat: Flip7Player) {
    this.used.push(...seat.numbers.map((value): Card => ({ kind: 'number', value })));
    this.used.push(...seat.modifiers.map((value): Card => ({ kind: 'modifier', value })));
    if (seat.bustOn !== null) this.used.push({ kind: 'number', value: seat.bustOn });
    if (seat.secondChance) this.used.push({ kind: 'special', value: 'SECOND' });
  }

  waitingFor(): string[] {
    if (this.isOver() || this.phase === 'ROUND_END') return [];
    return [this.pending ? this.pending.byId : this.currentId];
  }

  private seat(id: string): Flip7Player {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  private active(): Flip7Player[] {
    return this.seats.filter((s) => s.status === 'IN');
  }

  private draw(): Card {
    if (this.deck.length === 0) {
      this.deck = shuffle(this.used);
      this.used = [];
    }
    return this.deck.pop()!;
  }

  act(playerId: string, raw: unknown) {
    const action = raw as Flip7Action;
    if (action.type === 'NEXT_ROUND') {
      if (this.phase !== 'ROUND_END' || this.isOver()) refuse('La manche n’est pas finie.');
      return this.startRound();
    }
    if (!this.waitingFor().includes(playerId)) refuse('Ce n’est pas ton tour.');
    const seat = this.seat(playerId);
    if (this.pending) {
      if (action.type !== 'TARGET' || !this.pending.targetIds.includes(action.targetId)) return refuse('Choisis un joueur encore en jeu.');
      const { special } = this.pending;
      this.pending = null;
      this.phase = 'PLAY';
      this.apply(special, playerId, action.targetId);
      return this.run();
    }
    switch (action.type) {
      case 'HIT':
        this.tasks.push({ type: 'DEAL', id: playerId });
        return this.run();
      case 'STAY':
        if (seat.numbers.length + seat.modifiers.length === 0) refuse('Il te faut au moins une carte pour t’arrêter.');
        seat.status = 'STAYED';
        this.say(`${this.name(playerId)} s’arrête à ${scoreOf(seat)} points.`);
        return this.run();
      default:
        refuse('Action inconnue.');
    }
  }

  /** Déroule les cartes en attente jusqu'à ce qu'un joueur doive choisir. */
  private run() {
    while (this.tasks.length > 0 && !this.pending) {
      if (this.seats.some((s) => s.status === 'FLIP7')) break;
      const task = this.tasks.shift()!;
      if (task.type === 'SPECIAL') this.chooseTarget(task.special, task.byId);
      else if (this.seat(task.id).status !== 'IN') {
        if (task.type === 'FLIP3') this.used.push(...task.aside.map((value): Card => ({ kind: 'special', value })));
      } else if (task.type === 'DEAL') {
        const special = this.receive(this.seat(task.id));
        if (special) this.chooseTarget(special, task.id);
      } else this.flipOne(task);
    }
    if (this.pending) return;
    if (this.active().length === 0 || this.seats.some((s) => s.status === 'FLIP7')) return this.endRound();
    do this.currentId = this.seatAfter(this.currentId);
    while (this.seat(this.currentId).status !== 'IN');
  }

  private flipOne(task: Extract<Task, { type: 'FLIP3' }>) {
    if (task.left === 0) {
      this.tasks.unshift(...task.aside.map((special): Task => ({ type: 'SPECIAL', byId: task.id, special })));
      return;
    }
    const special = this.receive(this.seat(task.id));
    // Une Seconde chance sert tout de suite ; Stop et 3 à la suite attendent la fin des trois cartes
    this.tasks.unshift({ ...task, left: task.left - 1, aside: special && special !== 'SECOND' ? [...task.aside, special] : task.aside });
    if (special === 'SECOND') this.chooseTarget('SECOND', task.id);
  }

  /** Donne une carte au joueur. Retourne la carte action éventuelle, à résoudre par l'appelant. */
  private receive(seat: Flip7Player): Flip7Special | null {
    const card = this.draw();
    const who = this.name(seat.id);
    if (card.kind === 'modifier') {
      seat.modifiers.push(card.value);
      this.say(`${who} gagne un bonus ${card.value === 'x2' ? '×2' : `+${card.value}`}.`);
      return null;
    }
    if (card.kind === 'special') {
      if (card.value !== 'SECOND' || seat.secondChance) return card.value;
      seat.secondChance = true;
      this.say(`${who} reçoit une Seconde chance.`);
      return null;
    }
    if (!seat.numbers.includes(card.value)) {
      seat.numbers.push(card.value);
      this.say(`${who} retourne un ${card.value}.`);
      if (seat.numbers.length >= UNIQUE_TO_WIN) {
        seat.status = 'FLIP7';
        this.say(`Flip 7 ! ${who} a 7 numéros différents.`);
      }
      return null;
    }
    if (seat.secondChance) {
      seat.secondChance = false;
      this.used.push(card, { kind: 'special', value: 'SECOND' });
      this.say(`Doublon de ${card.value} : ${who} utilise sa Seconde chance.`);
      return null;
    }
    seat.status = 'BUST';
    seat.bustOn = card.value;
    this.say(`Doublon de ${card.value} : ${who} saute !`);
    return null;
  }

  private chooseTarget(special: Flip7Special, byId: string) {
    const targets = this.active().filter((s) => special !== 'SECOND' || !s.secondChance);
    if (targets.length === 0) {
      this.used.push({ kind: 'special', value: special });
    } else if (targets.length === 1) {
      this.apply(special, byId, targets[0].id);
    } else {
      this.pending = { byId, special, targetIds: targets.map((s) => s.id) };
      this.phase = 'TARGET';
      this.say(`${this.name(byId)} pioche « ${SPECIAL_NAMES[special]} » et choisit un joueur.`);
    }
  }

  private apply(special: Flip7Special, byId: string, targetId: string) {
    const target = this.seat(targetId);
    const who = this.name(targetId);
    if (special === 'SECOND') {
      target.secondChance = true;
      this.say(`${this.name(byId)} donne une Seconde chance à ${who}.`);
      return;
    }
    this.used.push({ kind: 'special', value: special });
    if (special === 'FREEZE') {
      target.status = 'FROZEN';
      this.say(`Stop ! ${who} s’arrête à ${scoreOf(target)} points.`);
    } else {
      this.tasks.unshift({ type: 'FLIP3', id: targetId, left: 3, aside: [] });
      this.say(`${who} doit retourner 3 cartes.`);
    }
  }

  private endRound() {
    for (const task of this.tasks) {
      const specials = task.type === 'FLIP3' ? task.aside : task.type === 'SPECIAL' ? [task.special] : [];
      this.used.push(...specials.map((value): Card => ({ kind: 'special', value })));
    }
    this.tasks = [];
    for (const seat of this.seats) {
      seat.roundScore = scoreOf(seat);
      seat.total += seat.roundScore;
    }
    this.phase = 'ROUND_END';
    const best = leaders(Object.fromEntries(this.seats.map((s) => [s.id, s.total])));
    // À égalité en tête, on joue une manche de plus
    if (this.seat(best[0]).total >= FLIP7_TARGET_SCORE && best.length === 1) this.winnerIds = best;
  }

  autoPlay(playerId: string) {
    const seat = this.seat(playerId);
    if (this.pending) {
      const { special, targetIds } = this.pending;
      const others = targetIds.filter((id) => id !== playerId);
      const safe = special === 'FLIP3' && seat.numbers.length <= 1 && targetIds.includes(playerId);
      const byScore = (id: string) => this.seat(id).total + scoreOf(this.seat(id));
      const targetId = safe ? playerId : special === 'SECOND' ? pick(others) : others.sort((a, b) => byScore(b) - byScore(a))[0];
      return this.act(playerId, { type: 'TARGET', targetId });
    }
    // Chance de sauter d'après ses propres cartes : il y a n exemplaires du numéro n
    const risk = seat.secondChance ? 0 : seat.numbers.reduce((sum, n) => sum + Math.max(0, n - 1), 0) / 94;
    const hit = seat.numbers.length + seat.modifiers.length === 0 || (risk < 0.28 && scoreOf(seat) < 32);
    this.act(playerId, { type: hit ? 'HIT' : 'STAY' });
  }

  viewFor(): Flip7View {
    return {
      ...this.baseView(),
      round: this.round,
      phase: this.phase,
      currentId: this.phase === 'ROUND_END' ? null : this.waitingFor()[0] ?? null,
      players: this.seats.map((s) => ({ ...s, roundScore: scoreOf(s) })),
      deckCount: this.deck.length,
      pending: this.pending,
    };
  }
}
