import type { BaseView } from '../../../shared/src/types/table';

export interface EnginePlayer {
  id: string;
  name: string;
}

/** Coup refusé : le message est affiché au joueur. */
export class RuleError extends Error {}

/**
 * Socle des jeux de table. Une action illégale lève une `RuleError` avant toute modification de l'état.
 * `autoPlay` joue un coup correct à la place d'un joueur : ordinateur, absent ou parti.
 */
export abstract class TableEngine {
  protected winnerIds: string[] = [];
  private notice = { id: 0, text: '' };

  constructor(protected readonly players: EnginePlayer[]) {}

  abstract act(playerId: string, action: unknown): void;
  abstract autoPlay(playerId: string): void;
  abstract waitingFor(): string[];
  abstract viewFor(playerId: string): BaseView;

  isOver(): boolean {
    return this.winnerIds.length > 0;
  }

  /** Temps de réflexion d'une place tenue par l'ordinateur, en millisecondes. */
  autoDelay(_playerId: string): number {
    return 1100;
  }

  /** Heure à laquelle `onDeadline` doit être appelé, ou `null`. */
  get deadline(): number | null {
    return null;
  }

  onDeadline(): void {}

  protected say(text: string) {
    this.notice = { id: this.notice.id + 1, text };
  }

  protected name(id: string): string {
    return this.players.find((p) => p.id === id)?.name ?? '';
  }

  /** Joueur assis `steps` places plus loin. */
  protected seatAfter(id: string, steps = 1): string {
    const n = this.players.length;
    const index = this.players.findIndex((p) => p.id === id);
    return this.players[(((index + steps) % n) + n) % n].id;
  }

  protected baseView(): BaseView {
    return { waitingFor: this.waitingFor(), notice: this.notice, winnerIds: this.winnerIds };
  }
}

export function refuse(message: string): never {
  throw new RuleError(message);
}

export function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** Clés dont la valeur est la plus haute. */
export function leaders(scores: Record<string, number>): string[] {
  const best = Math.max(...Object.values(scores));
  return Object.keys(scores).filter((id) => scores[id] === best);
}
