import type { Server } from 'socket.io';
import type { TableClientEvents, TableServerEvents } from '../../../shared/src/types/table';
import { RuleError } from './TableEngine';
import { TableManager } from './TableManager';

/** Branche les jeux de table sur leur propre espace Socket.io, à côté de District Noir. */
export function registerTables(io: Server) {
  const tables = io.of('/tables') as unknown as ReturnType<Server<TableClientEvents, TableServerEvents>['of']>;
  const manager = new TableManager((socketId, state) => tables.sockets.get(socketId)?.emit('table_state', state));

  tables.on('connection', (socket) => {
    /** Exécute la demande et renvoie au joueur la raison d'un refus. */
    const guard = (run: () => void) => {
      try {
        run();
      } catch (error) {
        if (!(error instanceof RuleError)) console.error('[TABLE] Demande invalide', error);
        socket.emit('table_error', { message: error instanceof RuleError ? error.message : 'Action impossible.' });
      }
    };

    socket.on('table_create', (data) => guard(() => socket.emit('table_session', manager.create(socket.id, data.gameId, data.name))));
    socket.on('table_join', (data) =>
      guard(() => socket.emit('table_session', manager.join(socket.id, data.gameId, data.code, data.name))),
    );
    socket.on('table_resume', (data) =>
      guard(() => {
        const session = manager.resume(socket.id, data.code, data.token);
        if (session) socket.emit('table_session', session);
        else socket.emit('table_closed', { message: 'Cette partie n’existe plus. Tu peux en créer une nouvelle.' });
      }),
    );
    socket.on('table_add_bot', () => guard(() => manager.addBot(socket.id)));
    socket.on('table_remove_bot', (data) => guard(() => manager.removeBot(socket.id, data.seatId)));
    socket.on('table_options', (options) => guard(() => manager.setOptions(socket.id, options)));
    socket.on('table_lobby', () => guard(() => manager.backToLobby(socket.id)));
    socket.on('table_start', () => guard(() => manager.start(socket.id)));
    socket.on('table_action', (action) => guard(() => manager.act(socket.id, action)));
    socket.on('table_leave', () => guard(() => manager.leave(socket.id)));
    socket.on('disconnect', () => manager.disconnect(socket.id));
  });
}
