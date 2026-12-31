import { randomBytes, randomUUID } from 'crypto';
import type { TableGameId, TablePhase, TableState } from '../../../shared/src/types/table';
import { TABLE_GAMES } from '../../../shared/src/tableGames';
import { readUnoRules } from '../../../shared/src/unoRules';
import { readTrioRules } from '../../../shared/src/trioRules';
import { Flip7Engine } from '../games/Flip7Engine';
import { SkyjoEngine } from '../games/SkyjoEngine';
import { TrioEngine } from '../games/TrioEngine';
import { UnoEngine } from '../games/UnoEngine';
import { Level8Engine } from '../games/level8/Level8Engine';
import { MomoEngine } from '../games/momo/MomoEngine';
import { PresagesEngine } from '../games/PresagesEngine';
import { RailEngine } from '../games/rail/RailEngine';
import { EnginePlayer, RuleError, TableEngine } from './TableEngine';

const ENGINES: Record<TableGameId, new (players: EnginePlayer[], options?: unknown) => TableEngine> = {
  skyjo: SkyjoEngine,
  uno: UnoEngine,
  'flip-7': Flip7Engine,
  'level-8': Level8Engine,
  momo: MomoEngine,
  'aventuriers-du-rail': RailEngine,
  trio: TrioEngine,
  presages: PresagesEngine,
};

/** Nettoie les réglages choisis par l'hôte, pour les jeux qui en ont. */
const READ_OPTIONS: Partial<Record<TableGameId, (raw: unknown) => unknown>> = { uno: readUnoRules, trio: readTrioRules };

const BOT_NAMES = ['Ada', 'Basile', 'Colette', 'Désiré', 'Edmée', 'Félix'];
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const NAME_MAX = 20;
/** Un joueur déconnecté est remplacé coup par coup passé ce délai, pour ne pas bloquer la table. */
const ABSENCE_MS = 60_000;
/** Une table sans personne est gardée ce temps-là, au cas où tout le monde revient. */
const EMPTY_TABLE_MS = 30 * 60_000;

interface Seat {
  id: string;
  /** Secret du joueur, demandé pour reprendre sa place. */
  token: string;
  name: string;
  socketId: string | null;
  isBot: boolean;
  /** Parti en cours de partie : l'ordinateur finit à sa place. */
  left: boolean;
  offlineSince: number;
}

interface Table {
  code: string;
  gameId: TableGameId;
  phase: TablePhase;
  hostId: string;
  seats: Seat[];
  options: unknown;
  engine: TableEngine | null;
  timer?: NodeJS.Timeout;
  cleanup?: NodeJS.Timeout;
}

/** Envoie son état à un joueur. */
type Send = (socketId: string, state: TableState) => void;

export class TableManager {
  private tables = new Map<string, Table>();
  private bySocket = new Map<string, { table: Table; seat: Seat }>();

  constructor(private readonly send: Send) {}

  create(socketId: string, gameId: TableGameId, name: string): { code: string; token: string } {
    if (!Object.hasOwn(TABLE_GAMES, gameId)) throw new RuleError('Jeu inconnu.');
    const seat = this.newSeat(name, socketId);
    const table: Table = { code: this.newCode(), gameId, phase: 'LOBBY', hostId: seat.id, seats: [seat], options: READ_OPTIONS[gameId]?.(null) ?? null, engine: null };
    this.leave(socketId);
    this.tables.set(table.code, table);
    this.bySocket.set(socketId, { table, seat });
    this.publish(table);
    return { code: table.code, token: seat.token };
  }

  join(socketId: string, gameId: TableGameId, rawCode: string, name: string): { code: string; token: string } {
    const code = String(rawCode).trim().toUpperCase();
    const table = this.tables.get(code);
    if (!table) throw new RuleError('Partie introuvable. Vérifie le code.');
    const already = this.bySocket.get(socketId);
    if (already?.table === table) return { code, token: already.seat.token };
    if (table.gameId !== gameId) throw new RuleError(`Ce code est celui d’une partie de ${TABLE_GAMES[table.gameId].title}.`);
    if (table.phase !== 'LOBBY') throw new RuleError('Cette partie a déjà commencé.');
    if (table.seats.length >= TABLE_GAMES[gameId].maxPlayers) throw new RuleError('Cette partie est déjà complète.');
    const seat = this.newSeat(name, socketId);
    this.leave(socketId);
    table.seats.push(seat);
    this.bySocket.set(socketId, { table, seat });
    this.publish(table);
    return { code, token: seat.token };
  }

  /** Reprend sa place après une coupure ou un rechargement. */
  resume(socketId: string, code: string, token: string): { code: string; token: string } | null {
    const table = this.tables.get(String(code));
    const seat = table?.seats.find((s) => !s.isBot && !s.left && s.token === token);
    if (!table || !seat) return null;
    if (seat.socketId) this.bySocket.delete(seat.socketId);
    seat.socketId = socketId;
    this.bySocket.set(socketId, { table, seat });
    this.publish(table);
    return { code: table.code, token };
  }

  addBot(socketId: string) {
    const { table } = this.hosted(socketId);
    if (table.seats.length >= TABLE_GAMES[table.gameId].maxPlayers) throw new RuleError('La table est complète.');
    const name = BOT_NAMES.find((n) => table.seats.every((s) => s.name !== n))!;
    table.seats.push({ ...this.newSeat(name, null), isBot: true });
    this.publish(table);
  }

  removeBot(socketId: string, seatId: string) {
    const { table } = this.hosted(socketId);
    table.seats = table.seats.filter((s) => !(s.isBot && s.id === seatId));
    this.publish(table);
  }

  setOptions(socketId: string, raw: unknown) {
    const { table } = this.hosted(socketId);
    table.options = READ_OPTIONS[table.gameId]?.(raw) ?? null;
    this.publish(table);
  }

  /** Après une partie, l'hôte ramène tout le monde au salon pour inviter ou changer les règles. */
  backToLobby(socketId: string) {
    const { table, seat } = this.located(socketId);
    if (table.phase !== 'OVER') throw new RuleError('La partie n’est pas finie.');
    if (table.hostId !== seat.id) throw new RuleError('Seul l’hôte de la partie peut faire ça.');
    this.openLobby(table);
  }

  private openLobby(table: Table) {
    table.seats = table.seats.filter((s) => !s.left);
    table.phase = 'LOBBY';
    table.engine = null;
    this.publish(table);
  }

  /** Lance la partie, ou la revanche quand la précédente est finie. */
  start(socketId: string) {
    const { table } = this.located(socketId);
    if (table.phase === 'PLAYING') return;
    if (table.phase === 'LOBBY') this.hosted(socketId);
    const seats = table.seats.filter((s) => !s.left);
    const { minPlayers } = TABLE_GAMES[table.gameId];
    if (seats.length < minPlayers) {
      if (table.phase === 'LOBBY') throw new RuleError(`Il faut au moins ${minPlayers} joueurs.`);
      // Les autres sont partis : retour au salon pour inviter quelqu'un
      return this.openLobby(table);
    }
    table.seats = seats;
    table.engine = new ENGINES[table.gameId](seats.map(({ id, name }) => ({ id, name })), table.options);
    table.phase = 'PLAYING';
    this.publish(table);
  }

  act(socketId: string, action: unknown) {
    const { table, seat } = this.located(socketId);
    if (!table.engine || table.phase !== 'PLAYING') throw new RuleError('La partie n’est pas en cours.');
    if (typeof action !== 'object' || action === null) throw new RuleError('Action inconnue.');
    table.engine.act(seat.id, action);
    this.publish(table);
  }

  leave(socketId: string) {
    const found = this.bySocket.get(socketId);
    if (!found) return;
    const { table, seat } = found;
    this.bySocket.delete(socketId);
    seat.socketId = null;
    if (table.phase === 'LOBBY') table.seats = table.seats.filter((s) => s !== seat);
    else seat.left = true;
    const humans = table.seats.filter((s) => !s.isBot && !s.left);
    if (humans.length === 0) return this.remove(table);
    if (table.hostId === seat.id) table.hostId = humans[0].id;
    this.publish(table);
  }

  disconnect(socketId: string) {
    const found = this.bySocket.get(socketId);
    if (!found) return;
    this.bySocket.delete(socketId);
    found.seat.socketId = null;
    found.seat.offlineSince = Date.now();
    this.publish(found.table);
  }

  private newSeat(name: string, socketId: string | null): Seat {
    const clean = typeof name === 'string' ? name.trim().slice(0, NAME_MAX) : '';
    if (!clean) throw new RuleError('Entre ton nom.');
    return { id: randomUUID(), token: randomUUID(), name: clean, socketId, isBot: false, left: false, offlineSince: 0 };
  }

  private newCode(): string {
    let code: string;
    do code = Array.from(randomBytes(CODE_LENGTH), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
    while (this.tables.has(code));
    return code;
  }

  private located(socketId: string) {
    const found = this.bySocket.get(socketId);
    if (!found) throw new RuleError('Tu n’es plus dans cette partie.');
    return found;
  }

  private hosted(socketId: string) {
    const found = this.located(socketId);
    if (found.table.phase !== 'LOBBY') throw new RuleError('La partie a déjà commencé.');
    if (found.table.hostId !== found.seat.id) throw new RuleError('Seul l’hôte de la partie peut faire ça.');
    return found;
  }

  private remove(table: Table) {
    clearTimeout(table.timer);
    clearTimeout(table.cleanup);
    this.tables.delete(table.code);
  }

  private publish(table: Table) {
    if (table.phase === 'PLAYING' && table.engine!.isOver()) table.phase = 'OVER';
    const seats = table.seats.map((s) => ({ id: s.id, name: s.name, connected: s.socketId !== null, isBot: s.isBot || s.left }));
    for (const seat of table.seats) {
      if (!seat.socketId) continue;
      this.send(seat.socketId, {
        code: table.code,
        gameId: table.gameId,
        phase: table.phase,
        hostId: table.hostId,
        myId: seat.id,
        options: table.options,
        seats,
        view: table.engine?.viewFor(seat.id) ?? null,
      });
    }
    clearTimeout(table.cleanup);
    if (table.seats.some((s) => s.socketId)) this.schedule(table);
    else {
      clearTimeout(table.timer);
      table.cleanup = setTimeout(() => this.remove(table), EMPTY_TABLE_MS);
    }
  }

  /** Programme le prochain événement automatique : coup de l'ordinateur, d'un absent, ou fin d'un chronomètre. */
  private schedule(table: Table) {
    clearTimeout(table.timer);
    const { engine } = table;
    if (!engine || table.phase !== 'PLAYING') return;
    const now = Date.now();
    let next: { delay: number; run: () => void } | null = null;
    const consider = (delay: number, run: () => void) => {
      if (Number.isFinite(delay) && (!next || delay < next.delay)) next = { delay, run };
    };
    for (const id of engine.waitingFor()) {
      const seat = table.seats.find((s) => s.id === id)!;
      if (seat.socketId) continue;
      const absence = seat.isBot || seat.left ? 0 : seat.offlineSince + ABSENCE_MS - now;
      consider(Math.max(absence, engine.autoDelay(id)), () => engine.autoPlay(id));
    }
    if (engine.deadline !== null) consider(engine.deadline - now, () => engine.onDeadline());
    const planned = next as { delay: number; run: () => void } | null;
    if (!planned) return;
    table.timer = setTimeout(() => {
      try {
        planned.run();
      } catch (error) {
        console.error(`[TABLE ${table.code}] Coup automatique impossible`, error);
        return;
      }
      this.publish(table);
    }, Math.max(0, planned.delay));
  }
}
