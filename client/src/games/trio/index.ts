import type { TableGame } from '../../table/types';
import { TrioBoard } from './TrioBoard';
import { TrioCover } from './TrioCover';
import { TrioRules } from './TrioRules';
import { TrioSettings } from './TrioSettings';

const game: TableGame = { id: 'trio', Board: TrioBoard, Rules: TrioRules, Settings: TrioSettings, Cover: TrioCover };
export default game;
