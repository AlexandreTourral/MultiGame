import type { TableGame } from '../../table/types';
import { RailBoard } from './RailBoard';
import { RailCover } from './RailCover';
import { RailRules } from './RailRules';

const game: TableGame = { id: 'aventuriers-du-rail', Board: RailBoard, Rules: RailRules, Cover: RailCover };
export default game;
