import type { UnoAction, UnoCard, UnoColor, UnoKind, UnoView } from '../../../shared/src/types/games/uno';
import { UNO_TARGET_SCORE } from '../../../shared/src/tableGames';
import { EnginePlayer, TableEngine, refuse, shuffle } from '../tables/TableEngine';

const COLORS: UnoColor[] = ['red', 'yellow', 'green', 'blue'];
const COLOR_NAMES: Record<UnoColor, string> = { red: 'rouge', yellow: 'jaune', green: 'vert', blue: 'bleu' };
const HAND_SIZE = 7;
const UNO_PENALTY = 2;

interface Seat {
  id: string;
  hand: UnoCard[];
  score: number;
  saidUno: boolean;
}

function buildDeck(): UnoCard[] {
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
  return shuffle(deck);
}

function cardPoints(card: UnoCard): number {
  if (card.kind === 'number') return card.value!;
  return card.color ? 20 : 50;
}

export class UnoEngine extends TableEngine {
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
  /** +4 posé, en attente de la réponse du joueur suivant. */
  private pending4: { byId: string; bluff: boolean } | null = null;
  private roundResult: UnoView['roundResult'] = null;

  constructor(players: EnginePlayer[]) {
    super(players);
    this.seats = players.map((p) => ({ id: p.id, hand: [], score: 0, saidUno: false }));
    this.startRound();
  }

  private startRound() {
    this.round++;
    this.deck = buildDeck();
    for (const seat of this.seats) {
      seat.hand = this.deck.splice(0, HAND_SIZE);
      seat.saidUno = false;
    }
    while (this.deck[this.deck.length - 1].kind === 'wild4') shuffle(this.deck);
    const first = this.deck.pop()!;
    this.discard = [first];
    this.color = first.color;
    this.direction = 1;
    this.phase = 'PLAY';
    this.drawnId = null;
    this.exposedId = null;
    this.pending4 = null;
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
  }

  waitingFor(): string[] {
    return this.isOver() || this.phase === 'ROUND_END' ? [] : [this.currentId];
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
  }

  private give(seat: Seat, count: number) {
    for (let i = 0; i < count; i++) {
      if (this.deck.length === 0) {
        const top = this.discard.pop()!;
        this.deck = shuffle(this.discard);
        this.discard = [top];
      }
      const card = this.deck.pop();
      if (card) seat.hand.push(card);
    }
    seat.saidUno = false;
    if (this.exposedId === seat.id) this.exposedId = null;
  }

  private canPlay(card: UnoCard): boolean {
    if (this.drawnId !== null && card.id !== this.drawnId) return false;
    if (!card.color || this.color === null || card.color === this.color) return true;
    return card.kind === this.top.kind && (card.kind !== 'number' || card.value === this.top.value);
  }

  act(playerId: string, raw: unknown) {
    const action = raw as UnoAction;
    if (action.type === 'NEXT_ROUND') {
      if (this.phase !== 'ROUND_END' || this.isOver()) refuse('La manche n’est pas finie.');
      return this.startRound();
    }
    if (this.phase === 'ROUND_END') refuse('La manche est finie.');
    const seat = this.seat(playerId);
    if (action.type === 'SAY_UNO') return this.sayUno(seat);
    if (action.type === 'CATCH_UNO') return this.catchUno(seat);
    if (playerId !== this.currentId) refuse('Ce n’est pas ton tour.');

    if (this.phase === 'CHALLENGE') {
      if (action.type !== 'ACCEPT' && action.type !== 'CHALLENGE') refuse('Réponds d’abord au +4.');
      return this.answerWild4(seat, action.type === 'CHALLENGE');
    }
    switch (action.type) {
      case 'PLAY':
        return this.play(seat, action.cardId, action.color);
      case 'DRAW': {
        if (this.drawnId !== null) refuse('Tu as déjà pioché.');
        this.exposedId = null;
        const before = seat.hand.length;
        this.give(seat, 1);
        this.say(`${this.name(seat.id)} pioche.`);
        const drawn = seat.hand.length > before ? seat.hand[seat.hand.length - 1] : null;
        if (drawn && this.canPlay(drawn)) this.drawnId = drawn.id;
        else this.advance();
        return;
      }
      case 'PASS':
        if (this.drawnId === null) refuse('Pioche avant de passer.');
        return this.advance();
      default:
        refuse('Action inconnue.');
    }
  }

  private sayUno(seat: Seat) {
    const early = seat.id === this.currentId && seat.hand.length === 2;
    if (seat.saidUno || (!early && this.exposedId !== seat.id)) refuse('Annonce « Uno » quand il te reste une carte à garder.');
    seat.saidUno = true;
    if (this.exposedId === seat.id) this.exposedId = null;
    this.say(`${this.name(seat.id)} : « Uno ! »`);
  }

  private catchUno(seat: Seat) {
    if (!this.exposedId || this.exposedId === seat.id) refuse('Personne à surprendre.');
    const caught = this.seat(this.exposedId!);
    this.give(caught, UNO_PENALTY);
    this.say(`Contre-Uno ! ${this.name(caught.id)} pioche ${UNO_PENALTY} cartes.`);
  }

  private play(seat: Seat, cardId: number, color?: UnoColor) {
    const card = seat.hand.find((c) => c.id === cardId);
    if (!card) return refuse('Cette carte n’est pas dans ta main.');
    if (!this.canPlay(card)) refuse('Cette carte ne va pas sur la pile.');
    if (!card.color && (!color || !COLORS.includes(color))) refuse('Choisis une couleur.');

    this.exposedId = null;
    seat.hand.splice(seat.hand.indexOf(card), 1);
    const bluff = card.kind === 'wild4' && this.color !== null && seat.hand.some((c) => c.color === this.color);
    this.discard.push(card);
    this.color = card.color ?? color!;
    if (seat.hand.length === 1 && !seat.saidUno) this.exposedId = seat.id;
    if (seat.hand.length > 1) seat.saidUno = false;

    const who = this.name(seat.id);
    const target = this.next();
    if (seat.hand.length === 0) {
      if (card.kind === 'draw2') this.give(this.seat(target), 2);
      if (card.kind === 'wild4') this.give(this.seat(target), 4);
      return this.endRound(seat);
    }

    switch (card.kind) {
      case 'number':
        this.say(`${who} joue un ${card.value} ${COLOR_NAMES[card.color!]}.`);
        return this.advance();
      case 'wild':
        this.say(`${who} choisit le ${COLOR_NAMES[this.color]}.`);
        return this.advance();
      case 'skip':
        this.say(`${this.name(target)} passe son tour.`);
        this.advance();
        return this.advance();
      case 'reverse':
        this.direction = this.direction === 1 ? -1 : 1;
        // À deux, l'inversion fait rejouer
        if (this.players.length === 2) this.drawnId = null;
        else this.advance();
        return this.say(`${who} inverse le sens du jeu.`);
      case 'draw2':
        this.give(this.seat(target), 2);
        this.say(`${this.name(target)} pioche 2 cartes et passe son tour.`);
        this.advance();
        return this.advance();
      case 'wild4':
        this.pending4 = { byId: seat.id, bluff };
        this.phase = 'CHALLENGE';
        this.say(`${who} pose un +4 et choisit le ${COLOR_NAMES[this.color]}.`);
        return this.advance();
    }
  }

  private answerWild4(seat: Seat, challenged: boolean) {
    const { byId, bluff } = this.pending4!;
    this.pending4 = null;
    this.phase = 'PLAY';
    const me = this.name(seat.id);
    if (challenged && bluff) {
      this.give(this.seat(byId), 4);
      this.say(`Bluff démasqué ! ${this.name(byId)} pioche 4 cartes.`);
      return;
    }
    const count = challenged ? 6 : 4;
    this.exposedId = null;
    this.give(seat, count);
    this.say(challenged ? `Le +4 était correct : ${me} pioche 6 cartes.` : `${me} pioche 4 cartes et passe son tour.`);
    this.advance();
  }

  private endRound(winner: Seat) {
    const points = this.seats.flatMap((s) => s.hand).reduce((sum, c) => sum + cardPoints(c), 0);
    winner.score += points;
    this.phase = 'ROUND_END';
    this.exposedId = null;
    this.roundResult = { winnerId: winner.id, points };
    this.say(`${this.name(winner.id)} n’a plus de cartes et marque ${points} points.`);
    if (winner.score >= UNO_TARGET_SCORE) this.winnerIds = [winner.id];
  }

  autoPlay(playerId: string) {
    if (this.phase === 'CHALLENGE') return this.act(playerId, { type: 'ACCEPT' });
    const seat = this.seat(playerId);
    const count = (color: UnoColor) => seat.hand.filter((c) => c.color === color).length;
    const best = [...COLORS].sort((a, b) => count(b) - count(a))[0];
    const rank = (c: UnoCard) => (c.kind === 'wild4' ? 2 : c.kind === 'wild' ? 1 : 0);
    const holdsColor = seat.hand.some((c) => c.color === this.color);
    const playable = seat.hand
      .filter((c) => this.canPlay(c) && !(c.kind === 'wild4' && holdsColor))
      .sort((a, b) => rank(a) - rank(b) || cardPoints(b) - cardPoints(a));
    if (playable.length === 0) return this.act(playerId, { type: this.drawnId === null ? 'DRAW' : 'PASS' });
    // L'ordinateur oublie parfois son annonce, pour laisser une chance de le surprendre
    if (seat.hand.length === 2 && !seat.saidUno && Math.random() < 0.8) this.sayUno(seat);
    this.act(playerId, { type: 'PLAY', cardId: playable[0].id, color: best });
  }

  viewFor(playerId: string): UnoView {
    const { hand } = this.seat(playerId);
    const myTurn = this.phase === 'PLAY' && playerId === this.currentId;
    return {
      ...this.baseView(),
      round: this.round,
      phase: this.phase,
      currentId: this.phase === 'ROUND_END' ? null : this.currentId,
      direction: this.direction,
      color: this.color,
      top: this.top,
      deckCount: this.deck.length,
      players: this.seats.map((s) => ({ id: s.id, cardCount: s.hand.length, score: s.score, saidUno: s.saidUno })),
      hand,
      playableIds: myTurn ? hand.filter((c) => this.canPlay(c)).map((c) => c.id) : [],
      drawnId: myTurn ? this.drawnId : null,
      exposedId: this.exposedId,
      roundResult: this.roundResult,
    };
  }
}
