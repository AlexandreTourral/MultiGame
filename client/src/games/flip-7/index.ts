import type { TableGame } from '../../table/types';
import { Flip7Board } from './Flip7Board';
import { Flip7Cover } from './Flip7Cover';
import { Flip7Rules } from './Flip7Rules';

const game: TableGame = { id: 'flip-7', Board: Flip7Board, Rules: Flip7Rules, Cover: Flip7Cover };
export default game;
