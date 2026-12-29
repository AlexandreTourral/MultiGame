import type { TableGame } from '../../table/types';
import { MomoBoard } from './MomoBoard';
import { MomoCover } from './MomoCover';
import { MomoRules } from './MomoRules';

const game: TableGame = { id: 'momo', Board: MomoBoard, Rules: MomoRules, Cover: MomoCover };
export default game;
