import type {
  PresagesAction,
  PresagesPending,
  PresagesPlayed,
  PresagesStep,
  PresagesView,
} from '../../../shared/src/types/games/presages';
import {
  FIRST_ABSOLUTE,
  PRESAGES_LAW_VALUE,
  PRESAGES_MAX_VALUE,
  PRESAGES_ROUNDS_TO_WIN,
  presagesCard,
  resolveTrick,
} from '../../../shared/src/presagesCards';
import { EnginePlayer, TableEngine, pick, refuse, shuffle } from '../tables/TableEngine';

interface Seat {
  id: string;
  team: number;
  absolute: number;
  /** Cartes en main, désignées par leur valeur. */
  hand: number[];
  wins: number;
}

const TRICK_MS = 4500;
const BOT_DELAY_MS = 1700;
/** Fins de tour imaginées par l'ordinateur pour juger une carte. */
const BOT_SAMPLES = 14;

const values = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** La Peur ne se défausse pas, même grâce à une autre carte. */
const discardable = (hand: number[]) => hand.filter((v) => presagesCard(v).effect.kind !== 'STAYS');
const quoted = (value: number) => `${presagesCard(value).name} (${value})`;

export class PresagesEngine extends TableEngine {
  private readonly seats: Seat[];
  private round = 0;
  private phase: PresagesView['phase'] = 'PLAY';
  private leaderId = '';
  private played: PresagesPlayed[] = [];
  private pending: PresagesPending | null = null;
  /** Où va la carte jouée de force, et celle qu'on n'a pas le droit de rejouer. */
  private forced: { ownerId: string; banned: number | null } | null = null;
  /** Celui à qui il faut rendre ou montrer une carte. */
  private askerId: string | null = null;
  /** Carte promise dans un échange, gardée secrète jusqu'à la réponse. */
  private gift: number | null = null;
  private law: PresagesView['law'] = null;
  private trickWinnerId: string | null = null;
  private nextLeaderId = '';
  private shown: PresagesView['shown'] = null;
  private showUntil: number | null = null;

  constructor(players: EnginePlayer[]) {
    super(players);
    const absolutes = shuffle(values(FIRST_ABSOLUTE, PRESAGES_MAX_VALUE));
    this.seats = players.map((p, i) => ({ id: p.id, team: 0, absolute: absolutes[i], hand: [], wins: 0 }));
    const ranked = [...this.seats].sort((a, b) => b.absolute - a.absolute);
    // Le plus fort et le plus faible ensemble ; à 6, trois paires, sinon les autres forment l'équipe adverse
    ranked.forEach((seat, i) => {
      const fromEdge = Math.min(i, ranked.length - 1 - i);
      seat.team = players.length === 6 ? fromEdge : Math.min(fromEdge, 1);
    });
    this.leaderId = ranked[0].id;
    this.startRound();
  }

  private seat(id: string): Seat {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  /** Taille de main, Absolu compris : l'équipe de 3 reçoit une carte de plus que l'équipe de 2. */
  private handSize(seat: Seat): number {
    if (this.seats.length === 4) return 5;
    if (this.seats.length === 6) return 4;
    return this.seats.filter((s) => s.team === seat.team).length === 3 ? 5 : 4;
  }

  private startRound() {
    this.round++;
    const first = this.round === 1;
    const deck = shuffle([...values(1, FIRST_ABSOLUTE - 1), ...(first ? [] : this.seats.map((s) => s.absolute))]);
    for (const seat of this.seats) {
      const kept = first ? [seat.absolute] : [];
      seat.hand = [...kept, ...deck.splice(0, this.handSize(seat) - kept.length)];
    }
    this.say(`Manche ${this.round} : ${this.name(this.leaderId)} commence.`);
    this.startTrick();
  }

  private startTrick() {
    this.phase = 'PLAY';
    this.played = [];
    this.law = null;
    this.shown = null;
    this.trickWinnerId = null;
    this.ask(this.leaderId, 'PLAY');
  }

  waitingFor(): string[] {
    return this.pending && !this.isOver() ? [this.pending.byId] : [];
  }

  autoDelay(): number {
    return BOT_DELAY_MS;
  }

  get deadline(): number | null {
    return this.showUntil;
  }

  private ask(byId: string, step: PresagesStep, targetIds: string[] = []) {
    const { hand } = this.seat(byId);
    const cards = step === 'PLAY' || step === 'FORCED' ? this.legal(hand) : step === 'EXTRA_DISCARD' ? discardable(hand) : hand;
    this.pending = { byId, step, targetIds, cards: step === 'LAW' ? [] : [...cards] };
  }

  /** Cartes permises par La Loi. Quand aucune ne convient, on joue ce qu'on veut. */
  private legal(hand: number[]): number[] {
    const free = hand.filter((v) => v !== this.forced?.banned);
    const allowed = free.filter((v) => (this.law === 'LOWER' ? v < PRESAGES_LAW_VALUE : v > PRESAGES_LAW_VALUE));
    return this.law && allowed.length > 0 ? allowed : free;
  }

  act(playerId: string, raw: unknown) {
    const action = raw as PresagesAction;
    if (action.type === 'NEXT_ROUND') {
      if (this.phase !== 'ROUND_END' || this.isOver()) refuse('La manche n’est pas finie.');
      return this.startRound();
    }
    const { pending } = this;
    if (!pending || pending.byId !== playerId) return refuse('Ce n’est pas ton tour.');
    if (pending.step === 'PLAY' || pending.step === 'FORCED') {
      if (action.type !== 'PLAY' || !pending.cards.includes(action.value)) return refuse('Tu ne peux pas jouer cette carte.');
      return this.play(playerId, action.value);
    }
    if (pending.step === 'LAW') {
      if (action.type !== 'LAW' || !['LOWER', 'HIGHER'].includes(action.law)) return refuse('Choisis plus fort ou plus faible.');
      this.law = action.law;
      this.say(`La Loi : il faut jouer ${action.law === 'LOWER' ? 'plus faible' : 'plus fort'} que ${PRESAGES_LAW_VALUE}.`);
      return this.advance();
    }
    if (action.type !== 'CHOOSE') return refuse('Termine d’abord l’effet de la carte.');
    this.choose(pending, action.targetId, action.value);
  }

  private play(playerId: string, value: number) {
    const seat = this.seat(playerId);
    const ownerId = this.forced?.ownerId ?? playerId;
    this.forced = null;
    seat.hand = seat.hand.filter((v) => v !== value);
    this.played.push({ ownerId, value, fate: null });
    this.say(`${this.name(playerId)} joue ${quoted(value)}${ownerId === playerId ? '' : ` devant ${this.name(ownerId)}`}.`);
    this.applyInstant(playerId, value);
  }

  private holder(ownerId: string): PresagesPlayed | undefined {
    return this.played.find((p) => p.ownerId === ownerId);
  }

  /** Demande le choix que réclame une carte à effet immédiat, ou continue si l'effet est impossible. */
  private applyInstant(byId: string, value: number) {
    const { effect } = presagesCard(value);
    const others = this.seats.filter((s) => s.id !== byId);
    const hasCards = this.seat(byId).hand.length > 0;
    const owners = this.played.filter((p) => p.value !== value).map((p) => p.ownerId);
    const targets = (() => {
      switch (effect.kind) {
        case 'TRADE_HANDS':
          return hasCards ? others.filter((s) => s.hand.length > 0).map((s) => s.id) : [];
        case 'SHOW':
          return others.filter((s) => hasCards || s.hand.length > 0).map((s) => s.id);
        case 'TRADE_WITH_PLAYED':
          return hasCards ? owners.filter((id) => id !== byId) : [];
        case 'SWAP_PLACES':
          return owners;
        case 'TAKE_BACK':
          return owners.filter((id) => id !== byId && this.seat(id).hand.length > 0);
        case 'PASS_ON':
          // Posée de force devant un autre, elle y reste
          return this.holder(byId)?.value === value ? others.filter((s) => !this.holder(s.id)).map((s) => s.id) : [];
        default:
          return [];
      }
    })();
    if (effect.kind === 'LAW' && this.nextToPlay()) return this.ask(byId, 'LAW');
    if (targets.length === 0) return this.advance();
    this.ask(byId, effect.kind as PresagesStep, targets);
  }

  private choose(pending: PresagesPending, targetId?: string, value?: number) {
    const { byId, step } = pending;
    const me = this.seat(byId);
    const who = this.name(byId);
    const card = () => (value !== undefined && pending.cards.includes(value) ? value : refuse('Choisis une carte de ta main.'));
    if (step === 'GIVE_BACK' || step === 'SHOW_BACK') {
      const asker = this.seat(this.askerId!);
      const given = card();
      if (step === 'SHOW_BACK') return this.reveal(byId, asker.id, given);
      this.move(me, asker, given);
      this.move(asker, me, this.gift!);
      this.say(`${this.name(asker.id)} et ${who} échangent une carte.`);
      return this.advance();
    }
    if (step === 'EXTRA_DISCARD') {
      const lost = card();
      me.hand = me.hand.filter((v) => v !== lost);
      this.say(`${who} défausse aussi ${quoted(lost)}.`);
      return this.showTrick();
    }
    if (step === 'PASS_ON' && targetId === undefined) {
      this.say(`${who} garde ${quoted(this.holder(byId)!.value)} devant soi.`);
      return this.advance();
    }
    if (!targetId || !pending.targetIds.includes(targetId)) return refuse('Choisis un joueur.');
    const target = this.seat(targetId);
    const them = this.name(targetId);
    switch (step) {
      case 'TRADE_HANDS': {
        this.gift = card();
        this.askerId = byId;
        this.ask(targetId, 'GIVE_BACK');
        this.say(`${who} échange une carte avec ${them}.`);
        return;
      }
      case 'SHOW': {
        if (value !== undefined) return this.reveal(byId, targetId, card());
        if (target.hand.length === 0) return refuse(`${them} n’a plus de carte à montrer.`);
        this.askerId = byId;
        this.ask(targetId, 'SHOW_BACK');
        return this.say(`${who} demande à voir une carte de ${them}.`);
      }
      case 'TRADE_WITH_PLAYED': {
        const given = card();
        const slot = this.holder(targetId)!;
        me.hand = [...me.hand.filter((v) => v !== given), slot.value];
        this.say(`${who} prend ${quoted(slot.value)} et met ${quoted(given)} à la place.`);
        this.liftLaw(slot.value);
        slot.value = given;
        // La carte est jouée devant l'autre joueur : c'est lui qui résout son effet immédiat
        return this.applyInstant(targetId, given);
      }
      case 'SWAP_PLACES': {
        const slot = this.holder(targetId)!;
        const mine = this.played.find((p) => presagesCard(p.value).effect.kind === 'SWAP_PLACES')!;
        [slot.value, mine.value] = [mine.value, slot.value];
        this.say(`${quoted(slot.value)} passe devant ${them}, contre ${quoted(mine.value)}.`);
        return this.advance();
      }
      case 'TAKE_BACK': {
        const slot = this.holder(targetId)!;
        this.played = this.played.filter((p) => p !== slot);
        target.hand.push(slot.value);
        this.liftLaw(slot.value);
        this.forced = { ownerId: targetId, banned: slot.value };
        this.ask(targetId, 'FORCED');
        return this.say(`${them} reprend ${quoted(slot.value)} et doit jouer autre chose.`);
      }
      case 'PASS_ON': {
        this.holder(byId)!.ownerId = targetId;
        this.forced = { ownerId: byId, banned: null };
        this.ask(targetId, 'FORCED');
        return this.say(`Le Rêve passe devant ${them}, qui doit jouer une carte devant ${who}.`);
      }
    }
  }

  /** La Loi ne s'applique plus dès qu'elle quitte la table. */
  private liftLaw(value: number) {
    if (presagesCard(value).effect.kind === 'LAW') this.law = null;
  }

  private move(from: Seat, to: Seat, value: number) {
    from.hand = from.hand.filter((v) => v !== value);
    to.hand.push(value);
  }

  private reveal(byId: string, toId: string, value: number) {
    this.shown = { byId, toId, value };
    this.say(`${this.name(byId)} montre une carte à ${this.name(toId)}.`);
    this.advance();
  }

  /** Premier joueur, dans l'ordre du tour, qui n'a pas de carte devant lui. */
  private nextToPlay(): string | undefined {
    return this.players.map((_, i) => this.seatAfter(this.leaderId, i)).find((id) => !this.holder(id));
  }

  private advance() {
    const next = this.nextToPlay();
    if (next) return this.ask(next, 'PLAY');
    this.endTrick();
  }

  private endTrick() {
    const { winner, discarded } = resolveTrick(this.played.map((p) => p.value));
    for (const slot of this.played) slot.fate = discarded.includes(slot.value) ? 'DISCARDED' : 'RETURNS';
    this.trickWinnerId = this.played.find((p) => p.value === winner)!.ownerId;
    const destiny = this.played.find((p) => presagesCard(p.value).effect.kind === 'LEFT_STARTS');
    this.nextLeaderId = destiny ? this.seatAfter(destiny.ownerId) : this.trickWinnerId;
    this.say(`${this.name(this.trickWinnerId)} remporte le tour avec ${quoted(winner)}.`);
    const extra = this.played.find((p) => p.fate === 'DISCARDED' && presagesCard(p.value).effect.kind === 'EXTRA_DISCARD');
    if (extra && discardable(this.seat(extra.ownerId).hand).length > 0) return this.ask(extra.ownerId, 'EXTRA_DISCARD');
    this.showTrick();
  }

  private showTrick() {
    this.pending = null;
    this.phase = 'TRICK_END';
    this.showUntil = Date.now() + TRICK_MS;
  }

  onDeadline() {
    if (this.phase !== 'TRICK_END') return;
    this.showUntil = null;
    for (const { ownerId, value, fate } of this.played) {
      if (fate === 'RETURNS') this.seat(ownerId).hand.push(value);
    }
    this.leaderId = this.nextLeaderId;
    const last = (seat: Seat) => seat.hand[0] ?? Infinity;
    // Plusieurs joueurs au bout : la plus forte dernière carte l'emporte
    const [best] = this.seats.filter((s) => s.hand.length <= 1).sort((a, b) => last(b) - last(a));
    if (!best) return this.startTrick();
    const team = this.seats.filter((s) => s.team === best.team);
    for (const seat of team) seat.wins++;
    this.phase = 'ROUND_END';
    this.leaderId = best.id;
    this.say(
      best.hand.length === 0
        ? `${this.name(best.id)} n’a plus de carte : manche gagnée !`
        : `${this.name(best.id)} n’a plus que ${quoted(best.hand[0])} : manche gagnée !`,
    );
    if (best.wins >= PRESAGES_ROUNDS_TO_WIN) this.winnerIds = team.map((s) => s.id);
  }

  autoPlay(playerId: string) {
    const { pending } = this;
    if (!pending) return;
    const { step, targetIds, cards } = pending;
    const { team } = this.seat(playerId);
    const isMate = (id: string) => this.seat(id).team === team;
    const rivals = targetIds.filter((id) => !isMate(id));
    const mates = targetIds.filter(isMate);
    const targetId = pick(rivals.length > 0 ? rivals : targetIds);
    const lowest = Math.min(...cards);
    const highest = Math.max(...cards);
    const choose = (target?: string, value?: number) => this.act(playerId, { type: 'CHOOSE', targetId: target, value });
    switch (step) {
      case 'PLAY':
      case 'FORCED':
        return this.act(playerId, { type: 'PLAY', value: this.bestCard(playerId, cards) });
      case 'LAW':
        return this.act(playerId, { type: 'LAW', law: pick(['LOWER', 'HIGHER']) });
      case 'SHOW':
        return mates.length > 0 && cards.length > 0 ? choose(mates[0], highest) : choose(targetIds.find((id) => this.seat(id).hand.length > 0) ?? targetId, cards[0]);
      case 'GIVE_BACK':
        return choose(undefined, isMate(this.askerId!) ? highest : lowest);
      case 'SHOW_BACK':
      case 'EXTRA_DISCARD':
        return choose(undefined, lowest);
      case 'TRADE_HANDS':
      case 'TRADE_WITH_PLAYED':
        return choose(targetId, lowest);
      default:
        return choose(targetId);
    }
  }

  /** Essaie chaque carte contre des fins de tour possibles, sans regarder les mains des autres. */
  private bestCard(playerId: string, cards: number[]): number {
    const me = this.seat(playerId);
    const visible = new Set([...me.hand, ...this.played.map((p) => p.value)]);
    const unknown = values(1, PRESAGES_MAX_VALUE).filter((v) => !visible.has(v));
    const ownerId = this.forced?.ownerId ?? playerId;
    const later = this.seats.filter((s) => s.id !== ownerId && !this.holder(s.id)).map((s) => s.id);
    const weight = (id: string) => {
      const seat = this.seat(id);
      const left = seat.hand.length + (this.holder(id) ? 1 : 0);
      return (seat.team === me.team ? 1 : -1) * (left <= 2 ? 6 : left === 3 ? 2 : 1);
    };
    const score = (value: number) => {
      let total = Math.random() * 0.1;
      for (let i = 0; i < BOT_SAMPLES; i++) {
        const guesses = shuffle([...unknown]);
        const table = [...this.played, { ownerId, value }, ...later.map((id, k) => ({ ownerId: id, value: guesses[k] }))];
        const { discarded } = resolveTrick(table.map((p) => p.value));
        for (const slot of table) if (discarded.includes(slot.value)) total += weight(slot.ownerId);
      }
      return total;
    };
    return cards.map((value) => ({ value, score: score(value) })).sort((a, b) => b.score - a.score)[0].value;
  }

  viewFor(playerId: string): PresagesView {
    const { pending, shown } = this;
    return {
      ...this.baseView(),
      round: this.round,
      phase: this.phase,
      players: this.seats.map(({ hand, ...seat }) => ({ ...seat, cardCount: hand.length })),
      hand: this.seat(playerId).hand,
      played: this.played,
      pending: pending && (pending.byId === playerId ? pending : { ...pending, cards: [] }),
      law: this.law,
      trickWinnerId: this.trickWinnerId,
      shown: shown && (shown.byId === playerId || shown.toId === playerId) ? shown : null,
    };
  }
}
