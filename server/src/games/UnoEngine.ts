import type { UnoAction, UnoCard, UnoColor, UnoKind, UnoView } from '../../../shared/src/types/games/uno';
import { UnoRules, readUnoRules } from '../../../shared/src/unoRules';
import { EnginePlayer, TableEngine, leaders, pick, refuse, shuffle } from '../tables/TableEngine';

const COLORS: UnoColor[] = ['red', 'yellow', 'green', 'blue'];
const COLOR_NAMES: Record<UnoColor, string> = { red: 'rouge', yellow: 'jaune', green: 'vert', blue: 'bleu' };
const PENALTIES: Partial<Record<UnoKind, number>> = { draw2: 2, wild4: 4 };
/** Cartes en plus quand on conteste à tort. */
const WRONG_CHALLENGE = 2;

interface Seat {
  id: string;
  hand: UnoCard[];
  score: number;
  saidUno: boolean;
}

function buildDeck(withShuffle: boolean): UnoCard[] {
  const deck: UnoCard[] = [];
  const add = (kind: UnoKind, color: UnoColor | null, value: number | null, count: number) => {
    for (let i = 0; i < count; i++) deck.push({ id: deck.length, kind, color, value });
  };
  for (const color of COLORS) {
    add('number', color, 0, 1);
    for (let value = 1; value <= 9; value++) add('number', color, value, 2);
    add('skip', color, null, 2);
    add('reverse', color, null, 2);
    add('draw2', color, null, 2);
  }
  add('wild', null, null, 4);
  add('wild4', null, null, 4);
  if (withShuffle) add('shuffle', null, null, 1);
  return shuffle(deck);
}

function cardPoints(card: UnoCard): number {
  if (card.kind === 'number') return card.value!;
  if (card.kind === 'shuffle') return 40;
  return card.color ? 20 : 50;
}

const sameSymbol = (a: UnoCard, b: UnoCard) => a.kind === b.kind && (a.kind !== 'number' || a.value === b.value);

export class UnoEngine extends TableEngine {
  private readonly rules: UnoRules;
  private seats: Seat[];
  private deck: UnoCard[] = [];
  private discard: UnoCard[] = [];
  private color: UnoColor | null = null;
  private direction: 1 | -1 = 1;
  private currentId = '';
  private round = 0;
  private phase: UnoView['phase'] = 'PLAY';
  private drawnId: number | null = null;
  private exposedId: string | null = null;
  /** Cartes à piocher par le joueur actif. `bluff` : le +4 a été posé sans en avoir le droit. */
  private penalty: { count: number; byId: string; bluff: boolean } | null = null;
  private roundResult: UnoView['roundResult'] = null;
  private turnEndsAt: number | null = null;

  constructor(players: EnginePlayer[], options?: unknown) {
    super(players);
    this.rules = readUnoRules(options);
    this.seats = players.map((p) => ({ id: p.id, hand: [], score: 0, saidUno: false }));
    this.startRound();
  }

  private startRound() {
    this.round++;
    this.deck = buildDeck(this.rules.shuffleCard);
    for (const seat of this.seats) {
      seat.hand = this.deck.splice(0, this.rules.handSize);
      seat.saidUno = false;
    }
    while (['wild4', 'shuffle'].includes(this.deck[this.deck.length - 1].kind)) shuffle(this.deck);
    const first = this.deck.pop()!;
    this.discard = [first];
    this.color = first.color;
    this.direction = 1;
    this.phase = 'PLAY';
    this.drawnId = null;
    this.exposedId = null;
    this.penalty = null;
    this.roundResult = null;

    const dealer = this.players[(this.round - 1) % this.players.length].id;
    this.currentId = this.seatAfter(dealer);
    const starter = this.name(this.currentId);
    this.say(`Manche ${this.round} : ${starter} commence.`);
    if (first.kind === 'draw2') {
      this.give(this.seat(this.currentId), 2);
      this.say(`${starter} pioche 2 cartes et passe son tour.`);
      this.advance();
    } else if (first.kind === 'skip') {
      this.say(`${starter} passe son tour.`);
      this.advance();
    } else if (first.kind === 'reverse') {
      this.direction = -1;
      this.currentId = dealer;
      this.say(`Sens inversé : ${this.name(dealer)} commence.`);
    }
    this.restartClock();
  }

  waitingFor(): string[] {
    return this.isOver() || this.phase === 'ROUND_END' ? [] : [this.currentId];
  }

  get deadline(): number | null {
    return this.waitingFor().length > 0 ? this.turnEndsAt : null;
  }

  /** Temps écoulé : un coup correct est joué à la place du joueur. */
  onDeadline() {
    this.autoPlay(this.currentId);
    this.restartClock();
  }

  private restartClock() {
    this.turnEndsAt = this.rules.turnSeconds > 0 ? Date.now() + this.rules.turnSeconds * 1000 : null;
  }

  private seat(id: string): Seat {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  private get top(): UnoCard {
    return this.discard[this.discard.length - 1];
  }

  private next(from = this.currentId): string {
    return this.seatAfter(from, this.direction);
  }

  private advance() {
    this.currentId = this.next();
    this.drawnId = null;
    this.phase = 'PLAY';
  }

  private drawOne(): UnoCard | null {
    if (this.deck.length === 0) {
      const top = this.discard.pop()!;
      this.deck = shuffle(this.discard);
      this.discard = [top];
    }
    return this.deck.pop() ?? null;
  }

  private give(seat: Seat, count: number) {
    for (let i = 0; i < count; i++) {
      const card = this.drawOne();
      if (card) seat.hand.push(card);
    }
    seat.saidUno = false;
    if (this.exposedId === seat.id) this.exposedId = null;
  }

  /** Mains échangées : les annonces repartent de zéro, sans punir personne pour une main reçue. */
  private resetCalls() {
    this.exposedId = null;
    for (const seat of this.seats) seat.saidUno = seat.hand.length === 1;
  }

  private isBluff(seat: Seat, card: UnoCard): boolean {
    return card.kind === 'wild4' && this.color !== null && seat.hand.some((c) => c.color === this.color);
  }

  /** Cartes que le joueur peut poser maintenant, selon la phase et les règles choisies. */
  private playable(seat: Seat): UnoCard[] {
    if (this.rules.noSpecialFinish && seat.hand.length === 1 && seat.hand[0].kind !== 'number') return [];
    const mine = seat.id === this.currentId;
    if (this.phase === 'PENALTY') return mine ? seat.hand.filter((c) => this.canCounter(c)) : [];
    if (this.phase === 'MORE') return mine ? seat.hand.filter((c) => sameSymbol(c, this.top)) : [];
    if (this.phase !== 'PLAY') return [];
    if (!mine) return this.rules.jumpIn ? seat.hand.filter((c) => c.color !== null && c.color === this.top.color && sameSymbol(c, this.top)) : [];
    return seat.hand.filter((card) => {
      if (this.drawnId !== null && card.id !== this.drawnId) return false;
      // Sans contestation possible, un +4 interdit est simplement refusé
      if (!this.rules.freeWild4 && !this.rules.challenge && this.isBluff(seat, card)) return false;
      return !card.color || this.color === null || card.color === this.color || sameSymbol(card, this.top);
    });
  }

  private canCounter(card: UnoCard): boolean {
    const { stackSame, stackMixed, deflect } = this.rules;
    if (card.kind in PENALTIES) {
      if (card.kind === this.top.kind) return stackSame;
      return stackMixed && (card.kind === 'wild4' || card.color === this.color);
    }
    return deflect && this.top.color !== null && (card.kind === 'reverse' || card.kind === 'skip') && card.color === this.color;
  }

  private canChallenge(): boolean {
    return this.phase === 'PENALTY' && this.top.kind === 'wild4' && this.rules.challenge && !this.rules.freeWild4;
  }

  private canDraw(seat: Seat): boolean {
    if (this.phase !== 'PLAY' || this.drawnId !== null) return false;
    return !this.rules.forcePlay || this.playable(seat).length === 0;
  }

  private canPass(): boolean {
    if (this.phase === 'MORE') return true;
    return this.phase === 'PLAY' && this.drawnId !== null && !this.rules.forcePlay;
  }

  act(playerId: string, raw: unknown) {
    const before = `${this.round}-${this.phase}-${this.currentId}-${this.top.id}-${this.drawnId}`;
    this.perform(playerId, raw as UnoAction);
    if (before !== `${this.round}-${this.phase}-${this.currentId}-${this.top.id}-${this.drawnId}`) this.restartClock();
  }

  private perform(playerId: string, action: UnoAction) {
    if (action.type === 'NEXT_ROUND') {
      if (this.phase !== 'ROUND_END' || this.isOver()) refuse('La manche n’est pas finie.');
      return this.startRound();
    }
    if (this.phase === 'ROUND_END') refuse('La manche est finie.');
    const seat = this.seat(playerId);
    if (action.type === 'SAY_UNO') return this.sayUno(seat);
    if (action.type === 'CATCH_UNO') return this.catchUno(seat);
    if (action.type === 'PLAY') return this.play(seat, action.cardId, action.color);
    if (playerId !== this.currentId) refuse('Ce n’est pas ton tour.');

    switch (action.type) {
      case 'ACCEPT':
      case 'CHALLENGE':
        if (this.phase !== 'PENALTY') refuse('Il n’y a rien à piocher.');
        return this.answerPenalty(seat, action.type === 'CHALLENGE');
      case 'SWAP':
        return this.swapHands(seat, action.targetId);
      case 'DRAW':
        if (!this.canDraw(seat)) refuse(this.phase === 'PLAY' && this.drawnId === null ? 'Tu as une carte à jouer.' : 'Tu ne peux pas piocher maintenant.');
        return this.drawForTurn(seat);
      case 'PASS':
        if (!this.canPass()) refuse(this.drawnId === null ? 'Pioche avant de passer.' : 'Tu dois jouer la carte piochée.');
        return this.advance();
      default:
        refuse('Action inconnue.');
    }
  }

  private drawForTurn(seat: Seat) {
    const { drawUntil, playDrawn } = this.rules;
    this.exposedId = null;
    let count = 0;
    let fits = false;
    do {
      const size = seat.hand.length;
      this.give(seat, 1);
      if (seat.hand.length === size) break;
      count++;
      const drawn = seat.hand[size];
      this.drawnId = drawn.id;
      fits = this.playable(seat).includes(drawn);
    } while (drawUntil && !fits);
    this.say(`${this.name(seat.id)} pioche${count > 1 ? ` ${count} cartes` : ''}.`);
    if (!fits || !(playDrawn || drawUntil)) this.advance();
  }

  private sayUno(seat: Seat) {
    if (!this.rules.callUno) refuse('Pas d’annonce avec ces règles.');
    const early = seat.hand.length === 2 && this.playable(seat).length > 0;
    if (seat.saidUno || (!early && this.exposedId !== seat.id)) refuse('Annonce « Uno » quand il te reste une carte à garder.');
    seat.saidUno = true;
    if (this.exposedId === seat.id) this.exposedId = null;
    this.say(`${this.name(seat.id)} : « Uno ! »`);
  }

  private catchUno(seat: Seat) {
    if (!this.exposedId || this.exposedId === seat.id) refuse('Personne à surprendre.');
    const caught = this.seat(this.exposedId!);
    this.give(caught, this.rules.unoPenalty);
    this.say(`Contre-Uno ! ${this.name(caught.id)} pioche ${this.rules.unoPenalty} carte${this.rules.unoPenalty > 1 ? 's' : ''}.`);
  }

  private play(seat: Seat, cardId: number, wanted?: UnoColor) {
    const card = seat.hand.find((c) => c.id === cardId);
    if (!card) return refuse('Cette carte n’est pas dans ta main.');
    const jumping = seat.id !== this.currentId;
    if (!this.playable(seat).includes(card)) refuse(jumping ? 'Ce n’est pas ton tour.' : 'Cette carte ne va pas ici.');
    const color = card.color ?? (this.rules.colorRoulette ? pick(COLORS) : wanted);
    if (!color || !COLORS.includes(color)) return refuse('Choisis une couleur.');

    if (jumping) {
      this.currentId = seat.id;
      this.drawnId = null;
    }
    this.exposedId = null;
    seat.hand.splice(seat.hand.indexOf(card), 1);
    const bluff = this.phase !== 'PENALTY' && !this.rules.freeWild4 && this.isBluff(seat, card);
    this.discard.push(card);
    this.color = color;
    if (this.rules.callUno && seat.hand.length === 1 && !seat.saidUno) this.exposedId = seat.id;
    if (seat.hand.length > 1) seat.saidUno = false;

    if (seat.hand.length === 0) {
      const count = (this.penalty?.count ?? 0) + (PENALTIES[card.kind] ?? 0);
      this.penalty = null;
      if (count > 0) this.give(this.seat(this.next()), count);
      return this.endRound(seat);
    }
    this.applyEffect(seat, card, bluff, jumping);
  }

  private applyEffect(seat: Seat, card: UnoCard, bluff: boolean, jumping: boolean) {
    const who = this.name(seat.id);
    const colorName = COLOR_NAMES[this.color!];
    switch (card.kind) {
      case 'number':
        this.say(`${who} ${jumping ? 'intercepte avec' : 'joue'} un ${card.value} ${colorName}.`);
        return this.applyNumber(seat, card);
      case 'wild':
        this.say(`${who} joue un joker : ${colorName}.`);
        return this.advance();
      case 'shuffle':
        this.shuffleHands();
        this.say(`Grand mélange ! Les mains sont redistribuées. Couleur : ${colorName}.`);
        return this.advance();
      case 'reverse':
        this.direction = this.direction === 1 ? -1 : 1;
        this.say(this.penalty ? `${who} renvoie la pénalité !` : `${who} inverse le sens du jeu.`);
        if (this.penalty) return this.passPenalty();
        if (this.players.length === 2 && this.rules.reverseReplay) {
          this.drawnId = null;
          return;
        }
        return this.advance();
      case 'skip':
        if (this.penalty) {
          this.say(`${who} esquive : la pénalité passe au suivant.`);
          return this.passPenalty();
        }
        this.say(`${this.name(this.next())} passe son tour.`);
        this.advance();
        return this.advance();
      case 'draw2':
      case 'wild4':
        this.penalty = { count: (this.penalty?.count ?? 0) + PENALTIES[card.kind]!, byId: seat.id, bluff };
        this.say(card.kind === 'draw2' ? `${who} pose un +2.` : `${who} pose un +4 : ${colorName}.`);
        return this.passPenalty();
    }
  }

  private applyNumber(seat: Seat, card: UnoCard) {
    if (card.value === 7 && this.rules.sevenSwap) {
      if (this.players.length === 2) return this.swapHands(seat, this.next(), true);
      this.phase = 'SWAP';
      return;
    }
    if (card.value === 0 && this.rules.zeroRotate) {
      const hands = new Map(this.seats.map((s) => [this.next(s.id), s.hand]));
      this.seats.forEach((s) => (s.hand = hands.get(s.id)!));
      this.resetCalls();
      this.say(`${this.name(seat.id)} joue un 0 : les mains tournent !`);
      return this.advance();
    }
    if (this.rules.multiples && seat.hand.some((c) => sameSymbol(c, card))) {
      this.phase = 'MORE';
      this.drawnId = null;
      return;
    }
    this.advance();
  }

  private swapHands(seat: Seat, targetId: string, automatic = false) {
    if (!automatic && this.phase !== 'SWAP') refuse('Pas d’échange en cours.');
    const target = this.seat(targetId);
    if (target === seat) refuse('Choisis un autre joueur.');
    [seat.hand, target.hand] = [target.hand, seat.hand];
    this.resetCalls();
    this.say(`${this.name(seat.id)} échange sa main avec ${this.name(targetId)}.`);
    this.advance();
  }

  private shuffleHands() {
    const all = shuffle(this.seats.flatMap((s) => s.hand));
    this.seats.forEach((s) => (s.hand = []));
    let id = this.next();
    for (const card of all) {
      this.seat(id).hand.push(card);
      id = this.next(id);
    }
    // Trop peu de cartes pour tout le monde : personne ne gagne par surprise
    for (const seat of this.seats) if (seat.hand.length === 0) this.give(seat, 1);
    this.resetCalls();
  }

  /** La pénalité arrive chez le joueur suivant, qui répond s'il le peut et pioche sinon. */
  private passPenalty() {
    this.advance();
    this.phase = 'PENALTY';
    const seat = this.seat(this.currentId);
    if (!this.canChallenge() && this.playable(seat).length === 0) this.takePenalty(seat, this.penalty!.count);
  }

  private answerPenalty(seat: Seat, challenged: boolean) {
    const { byId, bluff, count } = this.penalty!;
    if (challenged) {
      if (!this.canChallenge()) refuse('On ne peut pas contester cette carte.');
      if (bluff) {
        this.penalty = null;
        this.phase = 'PLAY';
        this.give(this.seat(byId), count);
        this.say(`Bluff démasqué ! ${this.name(byId)} pioche ${count} cartes.`);
        return;
      }
    }
    this.takePenalty(seat, challenged ? count + WRONG_CHALLENGE : count);
  }

  private takePenalty(seat: Seat, count: number) {
    this.penalty = null;
    this.exposedId = null;
    this.give(seat, count);
    this.phase = 'PLAY';
    if (this.rules.playAfterPenalty) {
      this.say(`${this.name(seat.id)} pioche ${count} cartes, puis joue.`);
      return;
    }
    this.say(`${this.name(seat.id)} pioche ${count} cartes et passe son tour.`);
    this.advance();
  }

  private endRound(winner: Seat) {
    const left = Object.fromEntries(this.seats.map((s) => [s.id, s.hand.reduce((sum, c) => sum + cardPoints(c), 0)]));
    const total = Object.values(left).reduce((a, b) => a + b, 0);
    const { scoring, target } = this.rules;
    const points = scoring === 'loser' ? left : { [winner.id]: total };
    for (const seat of this.seats) seat.score += points[seat.id] ?? 0;
    this.phase = 'ROUND_END';
    this.exposedId = null;
    this.roundResult = { winnerId: winner.id, points };
    this.say(`${this.name(winner.id)} n’a plus de cartes !`);
    if (target === 0) this.winnerIds = [winner.id];
    else if (this.seats.some((s) => s.score >= target)) {
      this.winnerIds = leaders(Object.fromEntries(this.seats.map((s) => [s.id, scoring === 'loser' ? -s.score : s.score])));
    }
  }

  autoPlay(playerId: string) {
    const seat = this.seat(playerId);
    const smallest = () => [...this.seats].filter((s) => s !== seat).sort((a, b) => a.hand.length - b.hand.length)[0];
    if (this.phase === 'SWAP') return this.act(playerId, { type: 'SWAP', targetId: smallest().id });

    const count = (color: UnoColor) => seat.hand.filter((c) => c.color === color).length;
    const best = [...COLORS].sort((a, b) => count(b) - count(a))[0];
    const rank = (c: UnoCard) => (c.kind === 'wild4' ? 2 : c.color ? 0 : 1);
    const playable = this.playable(seat)
      .filter((c) => this.phase === 'PENALTY' || this.rules.freeWild4 || !this.isBluff(seat, c))
      .sort((a, b) => rank(a) - rank(b) || cardPoints(b) - cardPoints(a));
    if (playable.length > 0) {
      // L'ordinateur oublie parfois son annonce, pour laisser une chance de le surprendre
      if (this.rules.callUno && seat.hand.length === 2 && !seat.saidUno && Math.random() < 0.8) this.sayUno(seat);
      return this.act(playerId, { type: 'PLAY', cardId: playable[0].id, color: best });
    }
    if (this.phase === 'PENALTY') return this.act(playerId, { type: 'ACCEPT' });
    if (this.canPass()) return this.act(playerId, { type: 'PASS' });
    if (this.canDraw(seat)) return this.act(playerId, { type: 'DRAW' });
    // Obligé de jouer, et il ne reste que le bluff
    this.act(playerId, { type: 'PLAY', cardId: this.playable(seat)[0].id, color: best });
  }

  viewFor(playerId: string): UnoView {
    const seat = this.seat(playerId);
    const myTurn = this.waitingFor().includes(playerId);
    return {
      ...this.baseView(),
      rules: this.rules,
      round: this.round,
      phase: this.phase,
      currentId: this.phase === 'ROUND_END' ? null : this.currentId,
      direction: this.direction,
      color: this.color,
      top: this.top,
      deckCount: this.deck.length,
      players: this.seats.map((s) => ({ id: s.id, cardCount: s.hand.length, score: s.score, saidUno: s.saidUno })),
      hand: seat.hand,
      playableIds: this.playable(seat).map((c) => c.id),
      drawnId: myTurn ? this.drawnId : null,
      canDraw: myTurn && this.canDraw(seat),
      canPass: myTurn && this.canPass(),
      penalty: this.penalty && { count: this.penalty.count, canChallenge: myTurn && this.canChallenge() },
      exposedId: this.exposedId,
      remainingMs: this.deadline === null ? null : Math.max(0, this.deadline - Date.now()),
      roundResult: this.roundResult,
    };
  }
}
