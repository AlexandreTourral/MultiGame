import type { MomoAction, MomoCard, MomoTurnResult, MomoView } from '../../../../shared/src/types/games/momo';
import { MOMO_ROUNDS_TO_WIN } from '../../../../shared/src/tableGames';
import { EnginePlayer, TableEngine, leaders, pick, refuse, shuffle } from '../../tables/TableEngine';
import { Constraints, letterFault, resolveConstraints, sameRoot } from './constraints';
import { frenchWords, isFrenchWord, normalizeWord } from './dictionary';
import { THEMES } from './themes';

const PILE_SIZE = 12;
const DUEL_PILE_SIZE = 22;
const SEARCH_MS = 45_000;
/** Une fois le premier mot trouvé, le temps laissé aux autres. */
const LAST_CALL_MS = 15_000;
const GIVE_MS = 15_000;
const REVEAL_MS = 7_000;
const THEME_REVEAL_MS = 14_000;
const MAX_WORD_LENGTH = 30;

const REQUIRED = 'EEEEAAAAIIIOOOUUURRRRSSSTTTNNNLLLCCCMMMPPPDDBFGVH';
const FORBIDDEN = 'EEEEAAAAIIIIOOOUURRRRSSSTTTNNNLLLCCMMPPDDBFGV';

interface Seat {
  id: string;
  collected: number;
  roundsWon: number;
  words: string[];
  /** Moment où l'ordinateur répondra s'il tient cette place. */
  answerAt: number;
}

function buildDeck(): MomoCard[] {
  const deck: MomoCard[] = [
    ...[...REQUIRED].map((letter): MomoCard => ({ kind: 'required', letter })),
    ...[...FORBIDDEN].map((letter): MomoCard => ({ kind: 'forbidden', letter })),
  ];
  const themes = Object.keys(THEMES);
  themes.forEach((theme) => deck.push({ kind: 'theme', themes: [theme] }));
  for (let i = 0; i < 4; i++) deck.push({ kind: 'theme', themes: shuffle([...themes]).slice(0, 2) });
  for (let i = 0; i < 7; i++) deck.push({ kind: 'inversion' });
  for (let i = 0; i < 5; i++) deck.push({ kind: 'flash' });
  return shuffle(deck);
}

export class MomoEngine extends TableEngine {
  private seats: Seat[];
  private deck: MomoCard[] = [];
  private cards: MomoCard[] = [];
  private constraints: Constraints = { required: [], forbidden: [], themes: [] };
  private round = 0;
  private turn = 0;
  private pot = 0;
  private phase: MomoView['phase'] = 'SEARCH';
  private giverId: string | null = null;
  private endsAt: number | null = null;
  private result: MomoTurnResult | null = null;
  private roundWinnerIds: string[] = [];
  /** À deux, chacun révèle deux cartes et doit trouver deux mots. */
  private readonly perTurn: number;
  private readonly turnsInRound: number;

  constructor(players: EnginePlayer[]) {
    super(players);
    this.perTurn = players.length === 2 ? 2 : 1;
    this.turnsInRound = players.length === 2 ? DUEL_PILE_SIZE / 2 : PILE_SIZE;
    this.seats = players.map((p) => ({ id: p.id, collected: 0, roundsWon: 0, words: [], answerAt: 0 }));
    this.startRound();
  }

  private startRound() {
    this.round++;
    this.turn = 0;
    this.pot = 0;
    this.deck = buildDeck();
    this.seats.forEach((s) => (s.collected = 0));
    this.startTurn();
  }

  private startTurn() {
    this.turn++;
    const drawn = this.deck.splice(0, this.perTurn * this.seats.length);
    this.cards = drawn;
    this.constraints = resolveConstraints(drawn);
    this.phase = 'SEARCH';
    this.result = null;
    this.giverId = null;
    this.endsAt = Date.now() + SEARCH_MS;
    for (const seat of this.seats) {
      seat.words = [];
      seat.answerAt = this.nextAnswerTime();
    }
    this.say(`Tour ${this.turn} : trouve ${this.perTurn === 2 ? 'deux mots' : 'un mot'} !`);
    if (this.constraints.themes.length === 0 && !this.hasSolution()) this.finishTurn({}, 'Aucun mot n’existe avec ces lettres.');
  }

  private hasSolution(): boolean {
    let left = this.perTurn;
    return frenchWords().some((word) => !letterFault(word, this.constraints) && --left === 0);
  }

  private nextAnswerTime(): number {
    return Date.now() + 9_000 + Math.random() * 14_000;
  }

  get deadline(): number | null {
    return this.isOver() ? null : this.endsAt;
  }

  autoDelay(playerId: string): number {
    if (this.phase === 'SEARCH') return Math.max(0, this.seat(playerId).answerAt - Date.now());
    return super.autoDelay(playerId);
  }

  waitingFor(): string[] {
    if (this.isOver()) return [];
    if (this.phase === 'GIVE') return [this.giverId!];
    return this.phase === 'SEARCH' ? this.searching().map((s) => s.id) : [];
  }

  private searching(): Seat[] {
    return this.seats.filter((s) => s.words.length < this.perTurn);
  }

  private seat(id: string): Seat {
    return this.seats.find((s) => s.id === id) ?? refuse('Joueur introuvable.');
  }

  act(playerId: string, raw: unknown) {
    const action = raw as MomoAction;
    const seat = this.seat(playerId);
    switch (action.type) {
      case 'WORD':
        return this.submit(seat, action.word);
      case 'GIVE': {
        if (this.phase !== 'GIVE' || this.giverId !== playerId) refuse('Ce n’est pas à toi de donner les cartes.');
        const target = this.seat(action.targetId);
        if (target === seat) refuse('Choisis un autre joueur.');
        return this.finishTurn(this.takeAll(target.id), `${this.name(playerId)} donne les cartes à ${this.name(target.id)}.`);
      }
      case 'CONTEST':
        return this.contest(playerId, action.targetId);
      case 'NEXT_TURN':
        if (this.phase !== 'REVEAL') refuse('Le tour n’est pas fini.');
        if (this.result?.contestable) refuse('Laisse aux autres le temps de contester.');
        return this.next();
      case 'NEXT_ROUND':
        if (this.phase !== 'ROUND_END' || this.isOver()) refuse('La manche n’est pas finie.');
        return this.startRound();
      default:
        refuse('Action inconnue.');
    }
  }

  private submit(seat: Seat, raw: string) {
    if (this.phase !== 'SEARCH') refuse('Trop tard, le tour est fini.');
    if (seat.words.length >= this.perTurn) refuse('Tu as déjà répondu.');
    if (typeof raw !== 'string' || raw.length > MAX_WORD_LENGTH) refuse('Mot trop long.');
    const word = normalizeWord(raw);
    if (word.length < 2) refuse('Écris un mot d’au moins 2 lettres.');
    const said = this.seats.flatMap((s) => s.words).find((w) => sameRoot(normalizeWord(w), word));
    if (said) refuse(`Trop proche de « ${said} », déjà donné.`);
    const themed = this.constraints.themes.length > 0;
    // Une faute de frappe ne coûte rien ; un vrai mot qui ne respecte pas les lettres, si
    if (!themed && !isFrenchWord(word)) refuse(`« ${raw.trim()} » n’est pas dans le dictionnaire.`);
    const why = letterFault(word, this.constraints);
    if (why) {
      this.finishTurn(this.takeAll(seat.id), `${this.name(seat.id)} s’est trompé de mot.`, { playerId: seat.id, word: raw.trim(), why });
      return;
    }

    const first = this.seats.every((s) => s.words.length < this.perTurn);
    seat.words.push(raw.trim().toLowerCase());
    seat.answerAt = this.nextAnswerTime();
    this.say(`${this.name(seat.id)} : « ${raw.trim()} »`);
    if (seat.words.length < this.perTurn) return;

    if (first && this.cards.some((c) => c.kind === 'flash')) {
      this.phase = 'GIVE';
      this.giverId = seat.id;
      this.endsAt = Date.now() + GIVE_MS;
      this.say(`Flash ! ${this.name(seat.id)} choisit qui ramasse.`);
      return;
    }
    const late = this.searching();
    if (late.length === 1) return this.finishTurn(this.takeAll(late[0].id), `${this.name(late[0].id)} est en dernier et ramasse.`);
    if (first) this.endsAt = Math.min(this.endsAt!, Date.now() + LAST_CALL_MS);
  }

  private takeAll(playerId: string): Record<string, number> {
    return { [playerId]: this.cards.length + this.pot };
  }

  onDeadline() {
    if (this.phase === 'REVEAL') return this.next();
    if (this.phase === 'GIVE') {
      const target = pick(this.seats.filter((s) => s.id !== this.giverId));
      return this.finishTurn(this.takeAll(target.id), `Temps écoulé : ${this.name(target.id)} ramasse.`);
    }
    if (this.phase !== 'SEARCH') return;
    const late = this.searching();
    if (late.length === this.seats.length) return this.finishTurn({}, 'Personne n’a trouvé.');
    const total = this.cards.length + this.pot;
    const share = Object.fromEntries(late.map((s, i) => [s.id, Math.floor((total + late.length - 1 - i) / late.length)]));
    this.finishTurn(share, late.length === 1 ? `${this.name(late[0].id)} ramasse.` : 'Temps écoulé : les retardataires se partagent les cartes.');
  }

  /** `taken` vide : les cartes restent au centre pour le prochain perdant. */
  private finishTurn(taken: Record<string, number>, reason: string, fault: MomoTurnResult['fault'] = null) {
    if (Object.keys(taken).length === 0) this.pot += this.cards.length;
    else this.pot = 0;
    for (const [id, count] of Object.entries(taken)) this.seat(id).collected += count;
    const contestable = this.constraints.themes.length > 0 && !fault && this.seats.some((s) => s.words.length > 0);
    this.result = { taken, reason, fault, contests: {}, contestable };
    this.phase = 'REVEAL';
    this.giverId = null;
    this.endsAt = Date.now() + (contestable ? THEME_REVEAL_MS : REVEAL_MS);
    this.say(reason);
  }

  private contest(playerId: string, targetId: string) {
    if (this.phase !== 'REVEAL' || !this.result?.contestable) return refuse('Rien à contester.');
    const target = this.seat(targetId);
    if (targetId === playerId || target.words.length === 0) refuse('Choisis le mot d’un autre joueur.');
    const votes = (this.result.contests[targetId] ??= []);
    if (votes.includes(playerId)) refuse('Tu as déjà contesté ce mot.');
    votes.push(playerId);
    if (votes.length <= (this.seats.length - 1) / 2) return this.say(`${this.name(playerId)} conteste « ${target.words.join(', ')} ».`);

    const total = Object.values(this.result.taken).reduce((a, b) => a + b, 0);
    for (const [id, count] of Object.entries(this.result.taken)) this.seat(id).collected -= count;
    target.collected += total;
    this.result = {
      ...this.result,
      taken: { [targetId]: total },
      reason: `« ${target.words.join(', ')} » est refusé : ${this.name(targetId)} ramasse.`,
      contestable: false,
    };
    this.say(this.result.reason);
  }

  private next() {
    if (this.turn < this.turnsInRound) return this.startTurn();
    this.phase = 'ROUND_END';
    this.endsAt = null;
    this.cards = [];
    this.roundWinnerIds = leaders(Object.fromEntries(this.seats.map((s) => [s.id, -s.collected])));
    for (const id of this.roundWinnerIds) this.seat(id).roundsWon++;
    this.say(`${this.roundWinnerIds.map((id) => this.name(id)).join(' et ')} gagne${this.roundWinnerIds.length > 1 ? 'nt' : ''} la manche.`);
    this.winnerIds = this.seats.filter((s) => s.roundsWon >= MOMO_ROUNDS_TO_WIN).map((s) => s.id);
  }

  autoPlay(playerId: string) {
    const seat = this.seat(playerId);
    if (this.phase === 'GIVE') {
      return this.act(playerId, { type: 'GIVE', targetId: pick(this.seats.filter((s) => s !== seat)).id });
    }
    const word = this.findWord();
    if (word) this.submit(seat, word);
    else seat.answerAt = Infinity;
  }

  private findWord(): string | null {
    const said = this.seats.flatMap((s) => s.words).map(normalizeWord);
    const fits = (word: string) => {
      const w = normalizeWord(word);
      return !letterFault(w, this.constraints) && !said.some((s) => sameRoot(s, w));
    };
    const { themes } = this.constraints;
    if (themes.length > 0) return pick(themes.flatMap((t) => THEMES[t]).filter(fits)) ?? null;
    // Les mots courts sont les plus courants : on garde le plus court d'un échantillon
    const words = frenchWords().filter((w) => w.length >= 3 && w.length <= 9 && fits(w));
    const sample = Array.from({ length: Math.min(8, words.length) }, () => pick(words));
    return sample.sort((a, b) => a.length - b.length)[0]?.toLowerCase() ?? frenchWords().find(fits)?.toLowerCase() ?? null;
  }

  viewFor(): MomoView {
    return {
      ...this.baseView(),
      round: this.round,
      turn: this.turn,
      turnsInRound: this.turnsInRound,
      phase: this.phase,
      cards: this.cards,
      ...this.constraints,
      pot: this.pot,
      wordsNeeded: this.perTurn,
      players: this.seats.map(({ id, collected, roundsWon, words }) => ({ id, collected, roundsWon, words })),
      giverId: this.giverId,
      remainingMs: this.endsAt === null ? null : Math.max(0, this.endsAt - Date.now()),
      result: this.result,
      roundWinnerIds: this.roundWinnerIds,
    };
  }
}
