import { useEffect } from 'react';
import { socket, isSocketServerConfigured } from './socket';
import { useGameStore } from '../store/gameStore';
import type { PlayerAction } from '@district-noir/shared';

function shouldAbortSession(errorMessage: string, phase: 'HOME' | 'WAITING' | 'PLAYING' | 'GAME_OVER'): boolean {
  if (phase === 'HOME') return false;
  const needles = [
    'Room introuvable',
    'identifiant invalide',
    'Partie introuvable',
    'Joueur introuvable',
    'Partie non démarrée',
    'Impossible de récupérer la partie',
  ];
  return needles.some((n) => errorMessage.includes(n));
}

let errorTimer: ReturnType<typeof setTimeout> | undefined;

/** Affiche une erreur temporaire ; une nouvelle erreur relance le délai au lieu d'être effacée par l'ancien. */
function showError(message: string, durationMs = 4000) {
  clearTimeout(errorTimer);
  useGameStore.getState().setError(message);
  errorTimer = setTimeout(() => useGameStore.getState().setError(null), durationMs);
}

/** Délai minimal entre deux actions : absorbe les doubles taps. */
const ACTION_COOLDOWN_MS = 400;
let actionPending = false;
let lastActionAt = 0;

export function useSocketInit() {
  const {
    setRoom,
    setGameState,
    setError,
    setGameOver,
    setOpponentDisconnected,
    blockRematch,
    recoverFromDroppedSession,
  } = useGameStore();

  useEffect(() => {
    if (!isSocketServerConfigured()) {
      setError(
        'Serveur de jeu non configuré. Ajoutez VITE_SERVER_URL dans Vercel (URL du backend Socket.io), puis redéployez.',
      );
      return;
    }

    socket.connect();

    socket.on('connect_error', () => {
      showError(
        'Impossible de joindre le serveur de jeu. Vérifiez que le backend est en ligne et que VITE_SERVER_URL est correct.',
        6000,
      );
    });

    socket.on('connect', () => {
      actionPending = false;
      const { roomId, playerId, lobbyPhase } = useGameStore.getState();
      if (roomId && playerId && lobbyPhase !== 'HOME') {
        socket.emit('reconnect_room', { roomId, playerId });
      }
    });

    socket.on('room_created', ({ roomId, playerId }) => {
      setRoom(roomId, playerId);
    });

    socket.on('room_joined', ({ roomId, playerId }) => {
      setRoom(roomId, playerId);
    });

    socket.on('game_started', (state) => {
      actionPending = false;
      setGameState(state);
    });

    socket.on('game_state', (state) => {
      actionPending = false;
      setGameState(state);
    });

    socket.on('game_over', ({ winnerId, state }) => {
      actionPending = false;
      setGameOver(winnerId, state);
    });

    socket.on('error', ({ message }) => {
      actionPending = false;
      const phase = useGameStore.getState().lobbyPhase;
      if (shouldAbortSession(message, phase)) {
        // Le résultat reste lisible, seule la revanche est perdue
        if (phase === 'GAME_OVER') blockRematch('Cette partie n’est plus ouverte sur le serveur.');
        else recoverFromDroppedSession(message);
        return;
      }
      showError(message);
    });

    socket.on('player_disconnected', () => {
      setOpponentDisconnected(true);
    });

    socket.on('opponent_reconnected', () => {
      setOpponentDisconnected(false);
    });

    socket.on('opponent_left', () => {
      const message = 'Ton adversaire a quitté la partie.';
      if (useGameStore.getState().lobbyPhase === 'GAME_OVER') blockRematch(message);
      else recoverFromDroppedSession(message);
    });

    return () => {
      socket.off('connect');
      socket.off('connect_error');
      socket.off('room_created');
      socket.off('room_joined');
      socket.off('game_started');
      socket.off('game_state');
      socket.off('game_over');
      socket.off('error');
      socket.off('player_disconnected');
      socket.off('opponent_reconnected');
      socket.off('opponent_left');
      socket.disconnect();
    };
  }, [setRoom, setGameState, setError, setGameOver, setOpponentDisconnected, blockRematch, recoverFromDroppedSession]);
}

export function createRoom(playerName: string) {
  if (!socket.connected) {
    showError('Non connecté au serveur. Réessayez dans quelques secondes.');
    return;
  }
  socket.emit('create_room', { playerName });
}

export function joinRoom(roomId: string, playerName: string) {
  if (!socket.connected) {
    showError('Non connecté au serveur. Réessayez dans quelques secondes.');
    return;
  }
  socket.emit('join_room', { roomId, playerName });
}

/** Quitte la partie pour de bon et revient à l'accueil du jeu. */
export function leaveRoom() {
  // Hors ligne, socket.io garderait le message en file et l'enverrait dans la partie suivante
  if (socket.connected) socket.emit('leave_room');
  else socket.connect();
  useGameStore.getState().reset();
}

/** Relance une partie avec le même adversaire, sans repasser par le code. */
export function requestRematch() {
  if (!socket.connected) {
    showError('Connexion perdue. Reconnexion en cours...');
    return;
  }
  socket.emit('rematch');
}

export function sendAction(action: PlayerAction) {
  // Hors ligne, l'action partirait avant la reconnexion à la partie : le serveur la refuserait
  // (« Room introuvable ») et le joueur serait renvoyé à l'accueil.
  if (!socket.connected) {
    showError('Connexion perdue. Reconnexion en cours...');
    return;
  }
  const now = Date.now();
  if (actionPending || now - lastActionAt < ACTION_COOLDOWN_MS) return;
  actionPending = true;
  lastActionAt = now;
  socket.emit('player_action', action);
}

export function requestGameState() {
  socket.emit('request_game_state');
}

export function reconnectRoom(roomId: string, playerId: string) {
  socket.emit('reconnect_room', { roomId, playerId });
}
