import { io, Socket } from 'socket.io-client';
import type { TableClientEvents, TableServerEvents } from '@district-noir/shared';
import { getSocketServerUrl } from '../socket/socket';

/** Connexion des jeux de table, séparée de celle de District Noir. */
export const tableSocket: Socket<TableServerEvents, TableClientEvents> = io(`${getSocketServerUrl()}/tables`, {
  autoConnect: false,
});
