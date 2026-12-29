import { create } from 'zustand';
import type { TableGameId, TableState } from '@district-noir/shared';

const SESSION_KEY = 'multigame-table';
const NAME_KEY = 'multigame-name';
const optionsKey = (gameId: TableGameId) => `multigame-options-${gameId}`;

export type TableSession = { gameId: TableGameId; code: string; token: string };

interface TableStore {
  table: TableState | null;
  session: TableSession | null;
  connected: boolean;
  error: string | null;
  name: string;
  setName: (name: string) => void;
  setSession: (session: TableSession | null) => void;
}

function read<T>(storage: () => Storage, key: string): T | null {
  try {
    return JSON.parse(storage().getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

function write(storage: () => Storage, key: string, value: unknown) {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible : la partie reste jouable, sans reprise après rechargement
  }
}

export const readOptions = (gameId: TableGameId) => read<unknown>(() => localStorage, optionsKey(gameId));
export const saveOptions = (gameId: TableGameId, options: unknown) => write(() => localStorage, optionsKey(gameId), options);

export const useTableStore = create<TableStore>((set) => ({
  table: null,
  session: read<TableSession>(() => sessionStorage, SESSION_KEY),
  connected: false,
  error: null,
  name: read<string>(() => localStorage, NAME_KEY) ?? '',
  setName: (name) => {
    write(() => localStorage, NAME_KEY, name);
    set({ name });
  },
  setSession: (session) => {
    write(() => sessionStorage, SESSION_KEY, session);
    set(session ? { session } : { session, table: null });
  },
}));
