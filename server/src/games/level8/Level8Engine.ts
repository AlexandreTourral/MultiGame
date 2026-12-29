import type { Level8Action, Level8Card, Level8Group, Level8View } from '../../../../shared/src/types/games/level8';
import { LEVEL8_MAX_VALUE as MAX_VALUE, extendGroup } from '../../../../shared/src/level8';
import { LEVELS } from '../../../../shared/src/tableGames';
import { EnginePlayer, TableEngine, pick, refuse, shuffle } from '../../tables/TableEngine';
import { LEVEL8_COLORS, findCombination } from './combos';

const HAND_SIZE = 10;
const JOKERS = 7;
const SKIPS = 4;

interface Seat {
  id: string;
  level: number;
  hand: Level8Card[];
  discard: Level8Card[];
  groups: Level8Group[];
  skipped: boolean;
}

function buildDeck(): Level8Card[] {
  const deck: Level8Card[] = [];
  for (const color of LEVEL8_COLORS) {
    for (let value = 1; value <= MAX_VALUE; value++) deck.push({ id: deck.length, kind: 'number', value, color });
  }
  for (let i = 0; i < JOKERS; i++) deck.push({ id: deck.length, kind: 'joker', value: null, color: null });
  for (let i = 0; i < SKIPS; i++) deck.push({ id: deck.length, kind: 'skip', value: null, color: null });
  return shuffle(deck);
}

export class Level8Engine extends TableEngine {
  private seats: Seat[];
  private deck: Level8Card[] = [];
  private usedSkips: Level8Card[] = [];
  private round = 0;
  private phase: Level8View['phase'] = 'DRAW';
  private currentId = '';
  private roundResult: Level8View['roundResult'] = null;

  constructor(players: EnginePlayer[]) {
    super(players);
    this.seats = players.map((p) => ({ id: p.id, level: 1, hand: [], discard: [], groups: [], skipped: false }));
    this.startRound();
  }

  private startRound() {
    this.round++;
    this.deck = buildDeck();
    this.usedSkips = [];
    for (const seat of this.seats) {
      Object.assign(seat, { hand: this.deck.splice(0, HAND_SIZE), discard: [], groups: [], skipped: false });
    }
    const dealer = this.players[(this.round - 1) % this.players.length].id;
    this.seat(dealer).discard.push(this.deck.pop()!);
    this.currentId = this.seatAfter(dealer);
    this.phase = 'DRAW';
    this.roundResult = null;
    this.say(`Manche ${this.round} : ${this.name(this.currentId)} commence.`);
  }

  waitingFor(): string[] {
    return this.isOver() || this.phase === 'ROUND_END' ? [] : [this.currentId];
  }

  private seat(id: string): Seat {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  private top(seat: Seat): Level8Card | null {
    return seat.discard[seat.discard.length - 1] ?? null;
  }

  act(playerId: string, raw: unknown) {
    const action = raw as Level8Action;
    if (action.type === 'NEXT_ROUND') {
      if (this.phase !== 'ROUND_END' || this.isOver()) refuse('La manche n’est pas finie.');
      return this.startRound();
    }
    if (!this.waitingFor().includes(playerId)) refuse('Ce n’est pas ton tour.');
    const seat = this.seat(playerId);

    if (action.type === 'DRAW_DECK' || action.type === 'DRAW_DISCARD') {
      if (this.phase !== 'DRAW') refuse('Tu as déjà pioché.');
      if (action.type === 'DRAW_DECK') this.drawFromDeck(seat);
      else this.drawFromDiscard(seat, action.fromId);
      this.phase = 'PLAY';
      return;
    }
    if (this.phase !== 'PLAY') refuse('Commence par piocher.');
    switch (action.type) {
      case 'LAY':
        return this.lay(seat);
      case 'ADD':
        return this.add(seat, action.cardId, action.ownerId, action.group);
      case 'DISCARD': {
        const card = this.inHand(seat, action.cardId);
        const targets = this.seats.filter((s) => s !== seat && !s.skipped);
        if (card.kind === 'skip' && targets.length > 0) refuse('Choisis qui doit passer son tour.');
        this.remove(seat, card);
        seat.discard.push(card);
        return this.endTurn(seat);
      }
      case 'SKIP': {
        const card = this.inHand(seat, action.cardId);
        const target = this.seat(action.targetId);
        if (card.kind !== 'skip') refuse('Ce n’est pas une carte Passe.');
        if (target === seat || target.skipped) refuse('Choisis un autre joueur.');
        this.remove(seat, card);
        this.usedSkips.push(card);
        target.skipped = true;
        this.say(`${this.name(target.id)} passera son prochain tour.`);
        return this.endTurn(seat);
      }
      default:
        refuse('Action inconnue.');
    }
  }

  private inHand(seat: Seat, cardId: number): Level8Card {
    return seat.hand.find((c) => c.id === cardId) ?? refuse('Cette carte n’est pas dans ta main.');
  }

  private remove(seat: Seat, card: Level8Card) {
    seat.hand = seat.hand.filter((c) => c !== card);
  }

  private drawFromDeck(seat: Seat) {
    if (this.deck.length === 0) {
      const buried = this.seats.flatMap((s) => s.discard.splice(0, s.discard.length - 1));
      this.deck = shuffle([...buried, ...this.usedSkips]);
      this.usedSkips = [];
    }
    const card = this.deck.pop();
    if (!card) return refuse('La pioche est vide : prends une carte dans une défausse.');
    seat.hand.push(card);
    this.say(`${this.name(seat.id)} pioche.`);
  }

  private drawFromDiscard(seat: Seat, fromId: string) {
    const from = this.seat(fromId);
    const card = this.top(from);
    if (!card) return refuse('Cette défausse est vide.');
    if (card.kind === 'skip') refuse('Une carte Passe ne se reprend pas.');
    from.discard.pop();
    seat.hand.push(card);
    this.say(`${this.name(seat.id)} prend une carte dans ${from === seat ? 'sa défausse' : `la défausse de ${this.name(fromId)}`}.`);
  }

  private combination(seat: Seat): Level8Group[] | null {
    return seat.groups.length > 0 ? null : findCombination(seat.hand, LEVELS[seat.level - 1]);
  }

  private lay(seat: Seat) {
    if (seat.groups.length > 0) refuse('Ton niveau est déjà posé.');
    const groups = this.combination(seat);
    if (!groups) return refuse('Il te manque des cartes pour ce niveau.');
    const used = new Set(groups.flatMap((g) => g.cards));
    seat.groups = groups;
    seat.hand = seat.hand.filter((c) => !used.has(c));
    this.say(`${this.name(seat.id)} pose son niveau ${seat.level} !`);
    if (seat.level === LEVELS.length) this.winnerIds = [seat.id];
    else if (seat.hand.length === 0) this.endRound(seat);
  }

  private add(seat: Seat, cardId: number, ownerId: string, index: number) {
    if (seat.groups.length === 0) refuse('Pose d’abord ton niveau.');
    const card = this.inHand(seat, cardId);
    const owner = this.seat(ownerId);
    const group = owner.groups[index];
    const extended = group && extendGroup(group, card);
    if (!extended) return refuse('Cette carte ne va pas ici.');
    owner.groups[index] = extended;
    this.remove(seat, card);
    this.say(`${this.name(seat.id)} complète une combinaison.`);
    if (seat.hand.length === 0) this.endRound(seat);
  }

  private endTurn(seat: Seat) {
    if (seat.hand.length === 0) return this.endRound(seat);
    let next = this.seat(this.seatAfter(seat.id));
    // La carte Passe est consommée au tour du joueur visé
    while (next.skipped) {
      next.skipped = false;
      this.say(`${this.name(next.id)} passe son tour.`);
      next = this.seat(this.seatAfter(next.id));
    }
    this.currentId = next.id;
    this.phase = 'DRAW';
  }

  private endRound(closer: Seat) {
    const gains: Record<string, number> = {};
    for (const seat of this.seats) {
      gains[seat.id] = seat === closer ? 2 : seat.groups.length > 0 ? 1 : 0;
      // Finir une manche depuis le niveau 7 donne la victoire
      if (seat.level + gains[seat.id] > LEVELS.length) this.winnerIds = [seat.id];
      seat.level = Math.min(LEVELS.length, seat.level + gains[seat.id]);
    }
    this.phase = 'ROUND_END';
    this.roundResult = { closerId: closer.id, gains };
    this.say(`${this.name(closer.id)} n’a plus de cartes et monte de 2 niveaux.`);
  }

  /** Nombre de cartes de la main qui servent déjà au niveau, pour comparer deux mains. */
  private usefulness(hand: Level8Card[], level: number): number {
    const numbers = hand.filter((c) => c.kind === 'number');
    let freeValues = numbers.map((c) => c.value);
    let score = hand.filter((c) => c.kind === 'joker').length * 4;
    for (const req of LEVELS[level - 1]) {
      const count = (test: (c: Level8Card) => boolean) => numbers.filter(test).length;
      if (req.kind === 'SET') {
        const sizes = Array.from({ length: MAX_VALUE }, (_, v) => Math.min(req.size, count((c) => c.value === v + 1)));
        score += sizes.reduce((sum, n) => sum + n * n, 0);
      } else if (req.kind === 'COLOR') {
        score += Math.min(req.size, Math.max(...LEVEL8_COLORS.map((color) => count((c) => c.color === color)))) * 2;
      } else {
        const windows = Array.from({ length: MAX_VALUE - req.size + 1 }, (_, s) =>
          Array.from({ length: req.size }, (_, i) => freeValues.indexOf(s + 1 + i)).filter((i) => i >= 0),
        );
        const best = windows.sort((a, b) => b.length - a.length)[0];
        score += best.length * 3;
        // Une deuxième suite se construit avec les cartes restantes
        freeValues = freeValues.filter((_, i) => !best.includes(i));
      }
    }
    return score;
  }

  autoPlay(playerId: string) {
    const seat = this.seat(playerId);
    const value = (hand: Level8Card[]) => this.usefulness(hand, seat.level);
    if (this.phase === 'DRAW') {
      const base = value(seat.hand);
      const tempting = this.seats.find((s) => {
        const top = this.top(s);
        // Une part de hasard évite que deux ordinateurs s'échangent les mêmes cartes sans fin
        if (!top || top.kind === 'skip' || Math.random() < 0.2) return false;
        if (seat.groups.length > 0) return this.seats.some((o) => o.groups.some((g) => extendGroup(g, top)));
        return top.kind === 'joker' || value([...seat.hand, top]) > base + 1;
      });
      if (!tempting && this.deck.length + this.usedSkips.length === 0 && this.seats.every((s) => s.discard.length <= 1)) {
        const any = this.seats.find((s) => s.discard.length > 0 && this.top(s)!.kind !== 'skip')!;
        return this.act(playerId, { type: 'DRAW_DISCARD', fromId: any.id });
      }
      return this.act(playerId, tempting ? { type: 'DRAW_DISCARD', fromId: tempting.id } : { type: 'DRAW_DECK' });
    }
    if (seat.groups.length === 0 && this.combination(seat)) return this.act(playerId, { type: 'LAY' });
    if (seat.groups.length > 0) {
      for (const card of seat.hand) {
        for (const owner of this.seats) {
          const group = owner.groups.findIndex((g) => extendGroup(g, card));
          if (group >= 0) return this.act(playerId, { type: 'ADD', cardId: card.id, ownerId: owner.id, group });
        }
      }
    }
    const skip = seat.hand.find((c) => c.kind === 'skip');
    const targets = this.seats.filter((s) => s !== seat && !s.skipped);
    if (skip && targets.length > 0) return this.act(playerId, { type: 'SKIP', cardId: skip.id, targetId: pick(targets).id });
    const discardable = skip ? [skip] : seat.hand.filter((c) => c.kind !== 'joker');
    const options = (discardable.length > 0 ? discardable : seat.hand).map((card) => ({
      card,
      rest: value(seat.hand.filter((c) => c !== card)),
    }));
    options.sort((a, b) => b.rest - a.rest);
    this.act(playerId, { type: 'DISCARD', cardId: options[0].card.id });
  }

  viewFor(playerId: string): Level8View {
    const me = this.seat(playerId);
    const myTurn = this.phase === 'PLAY' && this.currentId === playerId && !this.isOver();
    return {
      ...this.baseView(),
      round: this.round,
      phase: this.phase,
      currentId: this.waitingFor()[0] ?? null,
      players: this.seats.map((s) => ({
        id: s.id,
        level: s.level,
        cardCount: s.hand.length,
        discardTop: this.top(s),
        groups: s.groups,
        skipped: s.skipped,
      })),
      hand: me.hand,
      deckCount: this.deck.length,
      layable: myTurn ? (this.combination(me)?.flatMap((g) => g.cards.map((c) => c.id)) ?? null) : null,
      roundResult: this.roundResult,
    };
  }
}
