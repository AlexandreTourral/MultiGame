import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PublicGameState } from '../../shared/src/types/gameState';
import { GameEngine } from '../src/game/GameEngine';
import { RoomManager } from '../src/rooms/RoomManager';

const ALICE = { id: 'alice', name: 'Alice' };
const BOB = { id: 'bob', name: 'Bob' };

/** Joue tant que `during` est vrai : chacun pose ses cartes, puis prend quand sa main est vide. */
function play(view: (id: string) => PublicGameState, act: (id: string, state: PublicGameState) => void, during: (s: PublicGameState) => boolean, anyId: string) {
  for (let i = 0; i < 100 && during(view(anyId)); i++) {
    const id = view(anyId).currentPlayerId!;
    act(id, view(id));
  }
}

for (const [face, starter, second] of [
  ['BLANC', 'alice', 'bob'],
  ['NOIR', 'bob', 'alice'],
] as const) {
  test(`jeton sur ${face} : ${starter} commence, puis on alterne à chaque manche`, () => {
    const engine = new GameEngine('R', ALICE, BOB, face);
    const starters: string[] = [];
    for (let round = 1; round <= 4 && !engine.isGameOver(); round++) {
      const state = engine.getPublicState('alice');
      assert.equal(state.roundStarterId, state.currentPlayerId);
      assert.equal(state.players.find((p) => p.id === starter)!.camp, state.tossResult);
      starters.push(state.roundStarterId);
      play(
        (id) => engine.getPublicState(id),
        (id, s) => engine.applyAction(id, s.myHand[0] ? { type: 'PLAY_CARD', cardId: s.myHand[0].id } : { type: 'TAKE_CARDS' }),
        (s) => s.phase === 'PLAYING' && s.round === round,
        'alice',
      );
    }
    assert.deepEqual(starters, [starter, second, starter, second].slice(0, starters.length));
  });
}

test('le jeton tombe sur les deux faces', () => {
  const faces = new Set(Array.from({ length: 200 }, () => new GameEngine('R', ALICE, BOB).getPublicState('alice').tossResult));
  assert.equal(faces.size, 2);
});

function finishedRoom() {
  const rooms = new RoomManager();
  const { roomId, playerId: a } = rooms.createRoom('sa', 'Alice');
  const b = rooms.joinRoom('sb', roomId, 'Bob')!.playerId;
  const socketOf: Record<string, string> = { [a]: 'sa', [b]: 'sb' };
  const finish = () =>
    play(
      (id) => rooms.getPublicStateForPlayer(roomId, id)!,
      (id, s) => rooms.applyAction(socketOf[id]!, s.myHand[0] ? { type: 'PLAY_CARD', cardId: s.myHand[0].id } : { type: 'TAKE_CARDS' }),
      (s) => s.phase === 'PLAYING',
      a,
    );
  return { rooms, roomId, a, b, finish };
}

test('la revanche garde la room et les joueurs, seulement une fois la partie finie', () => {
  const { rooms, roomId, a, b, finish } = finishedRoom();
  assert.equal(rooms.rematch('sa'), null);
  finish();
  const before = rooms.getPublicStateForPlayer(roomId, a)!;
  assert.equal(before.phase, 'GAME_OVER');

  assert.equal(rooms.rematch('sb'), roomId);
  const after = rooms.getPublicStateForPlayer(roomId, a)!;
  assert.notEqual(after.gameId, before.gameId);
  assert.deepEqual([after.phase, after.round], ['PLAYING', 1]);
  assert.deepEqual(after.players.map((p) => p.id), [a, b]);
  assert.equal(rooms.rematch('sa'), null);
});

test('pas de revanche avec un joueur parti, mais possible s’il est seulement déconnecté', () => {
  const gone = finishedRoom();
  gone.finish();
  gone.rooms.leaveRoom('sb');
  assert.equal(gone.rooms.rematch('sa'), null);

  const asleep = finishedRoom();
  asleep.finish();
  asleep.rooms.disconnectSocket('sb');
  assert.equal(asleep.rooms.rematch('sa'), asleep.roomId);
  assert.ok(asleep.rooms.reconnectPlayer('sb2', asleep.roomId, asleep.b));
});
