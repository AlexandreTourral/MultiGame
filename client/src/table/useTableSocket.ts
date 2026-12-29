import { useEffect } from 'react';
import type { TableGameId } from '@district-noir/shared';
import { isSocketServerConfigured } from '../socket/socket';
import { tableSocket } from './socket';
import { readOptions, saveOptions, useTableStore } from './tableStore';

const ERROR_MS = 3500;
let errorTimer: ReturnType<typeof setTimeout> | undefined;

function showError(message: string) {
  clearTimeout(errorTimer);
  useTableStore.setState({ error: message });
  errorTimer = setTimeout(() => useTableStore.setState({ error: null }), ERROR_MS);
}

/** Relie la page d'un jeu au serveur et reprend la partie en cours s'il y en a une. */
export function useTableSocket(gameId: TableGameId) {
  useEffect(() => {
    if (!isSocketServerConfigured()) {
      useTableStore.setState({ error: 'Serveur de jeu non configuré (VITE_SERVER_URL).' });
      return;
    }
    const { setSession } = useTableStore.getState();
    if (useTableStore.getState().session?.gameId !== gameId) setSession(null);

    const onConnect = () => {
      useTableStore.setState({ connected: true });
      const { session } = useTableStore.getState();
      if (session) tableSocket.emit('table_resume', { code: session.code, token: session.token });
    };
    const onDisconnect = () => useTableStore.setState({ connected: false });
    const onConnectError = () => showError('Le serveur de jeu ne répond pas encore. Il peut mettre une minute à se réveiller.');

    tableSocket.on('connect', onConnect);
    tableSocket.on('disconnect', onDisconnect);
    tableSocket.on('connect_error', onConnectError);
    tableSocket.on('table_session', ({ code, token }) => setSession({ gameId, code, token }));
    tableSocket.on('table_state', (table) => useTableStore.setState({ table }));
    tableSocket.on('table_error', ({ message }) => showError(message));
    tableSocket.on('table_closed', ({ message }) => {
      setSession(null);
      showError(message);
    });
    tableSocket.connect();

    return () => {
      tableSocket.off();
      tableSocket.disconnect();
      useTableStore.setState({ connected: false, table: null, error: null });
    };
  }, [gameId]);
}

/** Hors ligne, socket.io garderait la demande en file et l'enverrait au mauvais moment. */
function whenConnected(run: () => void) {
  if (tableSocket.connected) run();
  else showError('Connexion au serveur en cours, réessaie dans quelques secondes.');
}

export const createTable = (gameId: TableGameId, name: string) =>
  whenConnected(() => {
    tableSocket.emit('table_create', { gameId, name });
    const options = readOptions(gameId);
    if (options) tableSocket.emit('table_options', options);
  });
export const joinTable = (gameId: TableGameId, code: string, name: string) =>
  whenConnected(() => tableSocket.emit('table_join', { gameId, code, name }));
export const addBot = () => whenConnected(() => tableSocket.emit('table_add_bot'));
export const removeBot = (seatId: string) => whenConnected(() => tableSocket.emit('table_remove_bot', { seatId }));
/** Les réglages de l'hôte sont gardés pour ses prochaines parties. */
export const setTableOptions = (gameId: TableGameId, options: unknown) =>
  whenConnected(() => {
    saveOptions(gameId, options);
    // Affiché tout de suite, sans attendre l'aller-retour avec le serveur
    useTableStore.setState(({ table }) => ({ table: table && { ...table, options } }));
    tableSocket.emit('table_options', options);
  });
export const backToLobby = () => whenConnected(() => tableSocket.emit('table_lobby'));
export const startTable = () => whenConnected(() => tableSocket.emit('table_start'));
export const sendTableAction = (action: unknown) => whenConnected(() => tableSocket.emit('table_action', action));

export function leaveTable() {
  if (tableSocket.connected) tableSocket.emit('table_leave');
  useTableStore.getState().setSession(null);
}
