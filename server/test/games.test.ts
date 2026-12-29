import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extendGroup } from '../../shared/src/level8';
import { LEVELS } from '../../shared/src/tableGames';
import { OFFICIAL_UNO_RULES, UNO_TOGGLES, readUnoRules } from '../../shared/src/unoRules';
import type { UnoRules } from '../../shared/src/unoRules';
import type { UnoCard } from '../../shared/src/types/games/uno';
import { RAIL_ROUTES } from '../../shared/src/railMap';
import type { Level8Card, Level8Color } from '../../shared/src/types/games/level8';
import type { MomoCard } from '../../shared/src/types/games/momo';
import { Flip7Engine } from '../src/games/Flip7Engine';
import { SkyjoEngine } from '../src/games/SkyjoEngine';
import { UnoEngine } from '../src/games/UnoEngine';
import { Level8Engine } from '../src/games/level8/Level8Engine';
import { findCombination } from '../src/games/level8/combos';
import { MomoEngine } from '../src/games/momo/MomoEngine';
import { letterFault, resolveConstraints, sameRoot } from '../src/games/momo/constraints';
import { RailEngine } from '../src/games/rail/RailEngine';
import { cheapestPath, longestPath } from '../src/games/rail/network';
import { RuleError, TableEngine } from '../src/tables/TableEngine';

const PLAYERS = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, name: id.toUpperCase() }));
const seated = (count: number) => PLAYERS.slice(0, count);

/** Propriétés privées d'un moteur, pour préparer ou vérifier une situation précise. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const inside = (engine: TableEngine) => engine as any;

/** Joue une partie entière avec l'ordinateur à toutes les places. */
function playOut(engine: TableEngine, check: () => void = () => {}, limit = 60_000) {
  for (let moves = 0; !engine.isOver(); moves++) {
    assert.ok(moves < limit, 'la partie ne se termine pas');
    const [id] = engine.waitingFor();
    if (id) engine.autoPlay(id);
    else engine.act('a', { type: 'NEXT_ROUND' });
    check();
  }
  for (const id of engine.viewFor('a').winnerIds) assert.ok(PLAYERS.some((p) => p.id === id));
}

for (const count of [2, 4, 6]) {
  test(`Skyjo se joue jusqu'au bout à ${count}`, () => {
    const engine = new SkyjoEngine(seated(count));
    playOut(engine, () => {
      const s = inside(engine);
      const onGrids = s.seats.flatMap((seat: { grid: unknown[] }) => seat.grid.filter(Boolean)).length;
      assert.equal(s.deck.length + s.discard.length + onGrids + (s.held === null ? 0 : 1), 150);
    });
  });

  test(`Uno se joue jusqu'au bout à ${count}`, () => {
    const engine = new UnoEngine(seated(count));
    playOut(engine, () => {
      const s = inside(engine);
      const inHands = s.seats.reduce((sum: number, seat: { hand: unknown[] }) => sum + seat.hand.length, 0);
      assert.equal(s.deck.length + s.discard.length + inHands, 108);
    });
  });

  test(`Flip 7 se joue jusqu'au bout à ${count}`, () => {
    const engine = new Flip7Engine(seated(count));
    playOut(engine, () => {
      const s = inside(engine);
      if (s.phase !== 'ROUND_END') return;
      const held = s.seats.reduce(
        (sum: number, p: { numbers: unknown[]; modifiers: unknown[]; bustOn: number | null; secondChance: boolean }) =>
          sum + p.numbers.length + p.modifiers.length + (p.bustOn === null ? 0 : 1) + (p.secondChance ? 1 : 0),
        0,
      );
      assert.equal(s.deck.length + s.used.length + held, 94);
    });
  });

  test(`Level 8 se joue jusqu'au bout à ${count}`, () => {
    const engine = new Level8Engine(seated(count));
    playOut(engine, () => {
      const s = inside(engine);
      type Seat = { hand: unknown[]; discard: unknown[]; groups: { cards: unknown[] }[] };
      const held = s.seats.reduce(
        (sum: number, p: Seat) => sum + p.hand.length + p.discard.length + p.groups.reduce((n, g) => n + g.cards.length, 0),
        0,
      );
      assert.equal(s.deck.length + s.usedSkips.length + held, 101);
    });
  });
}

for (const count of [2, 3, 5]) {
  test(`Les Aventuriers du Rail se joue jusqu'au bout à ${count}`, () => {
    const engine = new RailEngine(seated(count));
    playOut(engine, () => {
      const s = inside(engine);
      const inHands = s.seats.reduce(
        (sum: number, p: { hand: Record<string, number> }) => sum + Object.values(p.hand).reduce((a, b) => a + b, 0),
        0,
      );
      assert.equal(s.deck.length + s.discard.length + s.faceUp.length + inHands, 110);
      assert.ok(s.seats.every((p: { trains: number }) => p.trains >= 0));
    });
    const doubles = RAIL_ROUTES.filter((r) => r.side === 1);
    const { claimed } = engine.viewFor('a');
    for (const route of doubles) {
      const twin = RAIL_ROUTES.find((r) => r.side === -1 && r.from === route.from && r.to === route.to)!;
      if (claimed[route.id] && claimed[twin.id]) {
        assert.ok(count >= 4, 'une seule voie ouverte à 2 ou 3');
        assert.notEqual(claimed[route.id], claimed[twin.id]);
      }
    }
  });
}

for (const count of [2, 4]) {
  test(`Momo se joue jusqu'au bout à ${count}`, () => {
    const engine = new MomoEngine(seated(count));
    const s = inside(engine);
    for (let step = 0; !engine.isOver(); step++) {
      assert.ok(step < 5000);
      const { phase } = engine.viewFor();
      if (phase === 'ROUND_END') engine.act('a', { type: 'NEXT_ROUND' });
      else if (phase === 'REVEAL') engine.onDeadline();
      else {
        const next = engine.waitingFor().find((id) => Number.isFinite(engine.autoDelay(id)));
        if (next) engine.autoPlay(next);
        else engine.onDeadline();
      }
      const taken = s.seats.reduce((sum: number, p: { collected: number }) => sum + p.collected, 0);
      const perTurn = count === 2 ? 4 : count;
      if (s.phase === 'REVEAL') assert.equal(taken + s.pot, s.turn * perTurn);
    }
  });
}

test('un coup invalide est refusé sans rien changer', () => {
  const engines = [SkyjoEngine, UnoEngine, Flip7Engine, Level8Engine, RailEngine].map((E) => new E(seated(3)));
  const junk = [{}, { type: 'X' }, { type: 'PLAY', cardId: 'x' }, { type: 'SWAP', slot: 99 }, { type: 'NEXT_ROUND' }, { type: 'CLAIM', routeId: 1, color: 'red', locos: -1 }];
  for (const engine of engines) {
    const before = JSON.stringify(engine);
    for (const { id } of seated(3)) {
      for (const action of junk) assert.throws(() => engine.act(id, action), RuleError);
    }
    assert.equal(JSON.stringify(engine), before);
  }
});

test('Skyjo : la colonne identique disparaît et le score du premier à finir est doublé', () => {
  const engine = new SkyjoEngine(seated(2));
  const s = inside(engine);
  const row = (value: number) => ({ value, up: true });
  s.step = 'DRAW';
  s.currentId = 'a';
  s.discard = [5];
  s.seats[0].grid = [5, 1, 2, 3, 5, 1, 2, 3, 9, 2, 3, 4].map(row);
  s.seats[1].grid = Array(12).fill(0).map(row);
  s.seats[1].grid[0].up = false;
  engine.act('a', { type: 'TAKE_DISCARD' });
  engine.act('a', { type: 'SWAP', slot: 8 });
  assert.equal(s.seats[0].grid.filter(Boolean).length, 9);
  assert.equal(engine.viewFor('b').discardTop, 9);
  engine.act('b', { type: 'TAKE_DISCARD' });
  engine.act('b', { type: 'SWAP', slot: 0 });
  assert.equal(engine.viewFor('a').step, 'ROUND_END');
  assert.equal(s.seats[0].roundScore, 42);
  assert.equal(s.seats[1].roundScore, 9);
});

test('Uno : un +4 bluffé se retourne contre son auteur', () => {
  const engine = new UnoEngine(seated(3));
  const s = inside(engine);
  const card = (id: number, kind: string, color: string | null, value: number | null) => ({ id: 1000 + id, kind, color, value });
  Object.assign(s, { currentId: 'a', color: 'red', phase: 'PLAY', drawnId: null, direction: 1 });
  s.discard = [card(0, 'number', 'red', 9)];
  s.seats[0].hand = [card(1, 'wild4', null, null), card(2, 'number', 'red', 3), card(3, 'number', 'blue', 3)];
  s.seats[1].hand = [card(4, 'number', 'green', 1)];
  engine.act('a', { type: 'PLAY', cardId: 1001, color: 'green' });
  assert.throws(() => engine.act('b', { type: 'DRAW' }), RuleError);
  engine.act('b', { type: 'CHALLENGE' });
  assert.equal(s.seats[0].hand.length, 6);
  assert.equal(s.seats[1].hand.length, 1);
  assert.deepEqual(engine.waitingFor(), ['b']);
});

/** Partie de Uno préparée : A commence, sur un 5 rouge. */
function unoTable(rules: Partial<UnoRules>, hands: UnoCard[][]) {
  const engine = new UnoEngine(seated(hands.length), { ...OFFICIAL_UNO_RULES, ...rules });
  const s = inside(engine);
  Object.assign(s, { currentId: 'a', color: 'red', phase: 'PLAY', drawnId: null, penalty: null, direction: 1, exposedId: null });
  s.discard.push(uno(999, 'number', 'red', 5));
  hands.forEach((hand, i) => (s.seats[i].hand = hand));
  const sizes = () => s.seats.map((p: { hand: unknown[] }) => p.hand.length);
  return { engine, s, sizes };
}
const uno = (id: number, kind: UnoCard['kind'], color: UnoCard['color'], value: number | null = null): UnoCard => ({ id: 1000 + id, kind, color, value });
const filler = (id: number) => uno(id, 'number', 'yellow', 1);

test('Uno : chaque mélange de règles donne une partie qui se termine', () => {
  const toggles = UNO_TOGGLES.flatMap((g) => g.rules.map((r) => r.key));
  for (let i = 0; i < 150; i++) {
    const rules: Record<string, unknown> = { target: 0, handSize: pickOne([3, 7, 12]), scoring: pickOne(['winner', 'loser']) };
    toggles.forEach((key) => (rules[key] = Math.random() < 0.5));
    const engine = new UnoEngine(seated(2 + (i % 5)), rules);
    const total = rules.shuffleCard ? 109 : 108;
    playOut(engine, () => {
      const s = inside(engine);
      const inHands = s.seats.reduce((sum: number, seat: { hand: unknown[] }) => sum + seat.hand.length, 0);
      assert.equal(s.deck.length + s.discard.length + inHands, total);
    });
  }
});
const pickOne = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

test('Uno : les +2 se cumulent, et une Inversion renvoie le total', () => {
  const { engine, sizes } = unoTable({ stackSame: true, deflect: true }, [
    [uno(1, 'draw2', 'red'), filler(2), filler(3)],
    [uno(4, 'draw2', 'blue'), filler(5), filler(6)],
    [uno(7, 'reverse', 'blue'), filler(8), filler(9)],
  ]);
  engine.act('a', { type: 'PLAY', cardId: 1001 });
  engine.act('b', { type: 'PLAY', cardId: 1004 });
  assert.equal(engine.viewFor('c').penalty?.count, 4);
  engine.act('c', { type: 'PLAY', cardId: 1007 });
  assert.deepEqual(sizes(), [2, 6, 2]);
  assert.deepEqual(engine.waitingFor(), ['a']);
});

test('Uno : interception, 7 et doublons', () => {
  const jump = unoTable({ jumpIn: true }, [[filler(1), filler(2)], [filler(3), filler(4)], [uno(5, 'number', 'red', 5), filler(6), filler(7)]]);
  jump.engine.act('c', { type: 'PLAY', cardId: 1005 });
  assert.deepEqual(jump.engine.waitingFor(), ['a']);
  assert.throws(() => jump.engine.act('b', { type: 'PLAY', cardId: 1003 }), RuleError);

  const swap = unoTable({ sevenSwap: true }, [[uno(1, 'number', 'red', 7), filler(2), filler(3), filler(4)], [filler(5)], [filler(6), filler(7)]]);
  swap.engine.act('a', { type: 'PLAY', cardId: 1001 });
  swap.engine.act('a', { type: 'SWAP', targetId: 'b' });
  assert.deepEqual(swap.sizes(), [1, 3, 2]);

  const twins = unoTable({ multiples: true }, [[uno(1, 'number', 'red', 3), uno(2, 'number', 'blue', 3), filler(3), filler(4)], [filler(5)]]);
  twins.engine.act('a', { type: 'PLAY', cardId: 1001 });
  twins.engine.act('a', { type: 'PLAY', cardId: 1002 });
  assert.deepEqual(twins.engine.waitingFor(), ['b']);
  assert.equal(twins.engine.viewFor('b').color, 'blue');
});

test('Uno : pas de fin sur une carte spéciale, et réglages inconnus ignorés', () => {
  const { engine } = unoTable({ noSpecialFinish: true }, [[uno(1, 'skip', 'red')], [filler(2)]]);
  assert.throws(() => engine.act('a', { type: 'PLAY', cardId: 1001 }), RuleError);
  assert.deepEqual(readUnoRules({ handSize: 9999, jumpIn: 'oui', target: null }), OFFICIAL_UNO_RULES);
});

test('Uno : oublier son annonce coûte 2 cartes', () => {
  const engine = new UnoEngine(seated(3));
  const s = inside(engine);
  const red = (id: number) => ({ id: 1000 + id, kind: 'number', color: 'red', value: id });
  Object.assign(s, { currentId: 'a', color: 'red', phase: 'PLAY', drawnId: null, direction: 1 });
  s.seats[0].hand = [red(1), red(2)];
  engine.act('a', { type: 'PLAY', cardId: 1001 });
  assert.equal(engine.viewFor('b').exposedId, 'a');
  engine.act('c', { type: 'CATCH_UNO' });
  assert.equal(s.seats[0].hand.length, 3);
  assert.throws(() => engine.act('b', { type: 'CATCH_UNO' }), RuleError);
});

test('Flip 7 : ×2 ne double que les numéros, et un doublon fait sauter', () => {
  const engine = new Flip7Engine(seated(2));
  const s = inside(engine);
  Object.assign(s, { currentId: 'a', tasks: [], pending: null, phase: 'PLAY' });
  s.seats.forEach((p: object) => Object.assign(p, { status: 'IN', numbers: [3, 8, 6], modifiers: ['x2', 4], secondChance: false, bustOn: null }));
  assert.equal(engine.viewFor().players[0].roundScore, 38);
  s.deck.push({ kind: 'number', value: 8 });
  engine.act('a', { type: 'HIT' });
  assert.equal(s.seats[0].status, 'BUST');
  engine.act('b', { type: 'STAY' });
  assert.deepEqual(s.seats.map((p: { total: number }) => p.total), [0, 38]);
});

test('Flip 7 : les cartes action piochées pendant « 3 à la suite » attendent la fin', () => {
  const engine = new Flip7Engine(seated(3));
  const s = inside(engine);
  Object.assign(s, { currentId: 'a', tasks: [], pending: null, phase: 'PLAY' });
  s.seats.forEach((p: object) => Object.assign(p, { status: 'IN', numbers: [1], modifiers: [], secondChance: false, bustOn: null }));
  const number = (value: number) => ({ kind: 'number', value });
  s.deck.push(number(11), number(10), { kind: 'special', value: 'FREEZE' }, { kind: 'special', value: 'FLIP3' });
  engine.act('a', { type: 'HIT' });
  engine.act('a', { type: 'TARGET', targetId: 'b' });
  assert.deepEqual(s.seats[1].numbers, [1, 10, 11]);
  assert.equal(engine.viewFor().pending?.byId, 'b');
  engine.act('b', { type: 'TARGET', targetId: 'c' });
  assert.equal(s.seats[2].status, 'FROZEN');
  assert.deepEqual(engine.waitingFor(), ['b']);
});

const number = (value: number, color: Level8Color = 'red'): Level8Card => ({ id: value * 10 + color.length, kind: 'number', value, color });
const joker = (id: number): Level8Card => ({ id: 900 + id, kind: 'joker', value: null, color: null });

test('Level 8 : trouve les combinaisons, jokers compris', () => {
  const twoRuns = [1, 2, 3, 7, 9].map((v) => number(v));
  assert.equal(findCombination(twoRuns, LEVELS[0]), null);
  assert.deepEqual(findCombination([...twoRuns, joker(1)], LEVELS[0])!.map((g) => g.start), [1, 7]);
  // La suite doit laisser les rouges à la couleur
  const mixed = [number(1), number(2), number(3), number(9), number(1, 'blue'), number(2, 'blue'), number(3, 'blue')];
  assert.ok(findCombination(mixed, LEVELS[2]));
  assert.equal(findCombination(mixed.slice(1), LEVELS[2]), null);
});

test('Level 8 : une suite s’allonge par les deux bouts, sans boucler de 15 à 1', () => {
  const run = findCombination([13, 14, 15].map((v) => number(v)), [{ kind: 'RUN', size: 3 }])![0];
  assert.equal(extendGroup(run, number(1)), null);
  assert.equal(extendGroup(run, number(12))!.start, 12);
  assert.equal(extendGroup(run, joker(1))!.start, 12);
});

test('Momo : inversions, annulations et lettres cumulées', () => {
  const card = (kind: 'required' | 'forbidden', letter: string): MomoCard => ({ kind, letter });
  const cards = [card('required', 'F'), card('required', 'F'), card('forbidden', 'E')];
  assert.equal(letterFault('FALAFEL', resolveConstraints(cards)), 'il contient un E');
  assert.equal(letterFault('FAON', resolveConstraints(cards.slice(0, 2))), 'il faut 2 fois la lettre F');
  assert.deepEqual(resolveConstraints([...cards, { kind: 'inversion' }]).required, ['E']);
  assert.deepEqual(resolveConstraints([card('required', 'A'), card('forbidden', 'A')]).forbidden, []);
  assert.ok(sameRoot('CHANT', 'CHANTER'));
  assert.ok(!sameRoot('CHANT', 'CHATON'));
});

test('Rail : plus long chemin et billets', () => {
  const route = (from: string, to: string) => RAIL_ROUTES.find((r) => r.from === from && r.to === to)!;
  const line = [route('porto', 'lisbonne'), route('lisbonne', 'madrid'), route('porto', 'madrid'), route('madrid', 'bordeaux')];
  assert.equal(longestPath(line), line.reduce((sum, r) => sum + r.length, 0));
  assert.equal(longestPath([]), 0);
  assert.equal(cheapestPath('brest', 'moscou', () => Infinity), null);
});
