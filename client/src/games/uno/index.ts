import type { TableGame } from '../../table/types';
import { UnoBoard } from './UnoBoard';
import { UnoCover } from './UnoCover';
import { UnoRules } from './UnoRules';

const game: TableGame = { id: 'uno', Board: UnoBoard, Rules: UnoRules, Cover: UnoCover };
export default game;
