import { create } from 'zustand';
import type { PublicGameState } from '@district-noir/shared';

type LobbyPhase = 'HOME' | 'WAITING' | 'PLAYING' | 'GAME_OVER';

interface GameStore {
  lobbyPhase: LobbyPhase;
  roomId: string | null;
  playerId: string | null;
  playerName: string;
  gameState: PublicGameState | null;
  errorMessage: string | null;
  winnerId: string | null;
  instantWin: boolean;
  opponentDisconnected: boolean;
  /** Pourquoi la partie finie ne peut pas être rejouée avec le même adversaire. */
  rematchBlocked: string | null;

  setPlayerName: (name: string) => void;
  setRoom: (roomId: string, playerId: string) => void;
  setGameState: (state: PublicGameState) => void;
  setLobbyPhase: (phase: LobbyPhase) => void;
  setError: (message: string | null) => void;
  setGameOver: (winnerId: string | null, state: PublicGameState) => void;
  setOpponentDisconnected: (val: boolean) => void;
  blockRematch: (reason: string) => void;
  /** Retour accueil si la session partie est définitivement perdue ; conserve le pseudonyme. */
  recoverFromDroppedSession: (detail: string | null) => void;
  reset: () => void;
}

const SESSION_KEY = 'district-noir-session';

type SavedSession = Pick<GameStore, 'roomId' | 'playerId' | 'playerName'>;

/** Partie en cours avant un rechargement de la page (fréquent sur mobile quand l'onglet est mis en veille). */
function loadSession(): SavedSession | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as SavedSession | null;
    return saved?.roomId && saved.playerId ? saved : null;
  } catch {
    return null;
  }
}

const savedSession = loadSession();

export const useGameStore = create<GameStore>((set) => ({
  // Avec une session sauvegardée, le socket demande la reconnexion dès qu'il est connecté
  lobbyPhase: savedSession ? 'WAITING' : 'HOME',
  roomId: savedSession?.roomId ?? null,
  playerId: savedSession?.playerId ?? null,
  playerName: savedSession?.playerName ?? '',
  gameState: null,
  errorMessage: null,
  winnerId: null,
  instantWin: false,
  opponentDisconnected: false,
  rematchBlocked: null,

  setPlayerName: (name) => set({ playerName: name }),
  setRoom: (roomId, playerId) =>
    set((s) =>
      // Reconnexion en pleine partie : on garde le plateau affiché
      s.roomId === roomId && s.gameState
        ? { playerId }
        : {
            roomId,
            playerId,
            lobbyPhase: 'WAITING',
            gameState: null,
            errorMessage: null,
            opponentDisconnected: false,
            rematchBlocked: null,
          },
    ),
  setGameState: (state) => set({ gameState: state, lobbyPhase: 'PLAYING' }),
  setLobbyPhase: (phase) => set({ lobbyPhase: phase }),
  setError: (message) => set({ errorMessage: message }),
  setGameOver: (winnerId, state) => set({ winnerId, gameState: state, lobbyPhase: 'GAME_OVER', instantWin: state.instantWin }),
  setOpponentDisconnected: (val) => set({ opponentDisconnected: val }),
  blockRematch: (reason) => set({ rematchBlocked: reason }),
  recoverFromDroppedSession: (detail) =>
    set({
      lobbyPhase: 'HOME',
      roomId: null,
      playerId: null,
      gameState: null,
      winnerId: null,
      instantWin: false,
      opponentDisconnected: false,
      rematchBlocked: null,
      errorMessage:
        detail ??
        'La liaison avec la partie a été perdue. Tu peux recréer une partie depuis l’accueil.',
    }),
  reset: () =>
    set({
      lobbyPhase: 'HOME',
      roomId: null,
      playerId: null,
      gameState: null,
      errorMessage: null,
      winnerId: null,
      instantWin: false,
      opponentDisconnected: false,
      rematchBlocked: null,
    }),
}));

useGameStore.subscribe(({ lobbyPhase, roomId, playerId, playerName }) => {
  try {
    if (roomId && playerId && lobbyPhase !== 'HOME') {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ roomId, playerId, playerName }));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Stockage indisponible : la partie reste jouable, sans reprise après rechargement
  }
});
