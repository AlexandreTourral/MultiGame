import type { TableGame } from '../../table/types';
import { Level8Board } from './Level8Board';
import { Level8Cover } from './Level8Cover';
import { Level8Rules } from './Level8Rules';

const game: TableGame = { id: 'level-8', Board: Level8Board, Rules: Level8Rules, Cover: Level8Cover };
export default game;
