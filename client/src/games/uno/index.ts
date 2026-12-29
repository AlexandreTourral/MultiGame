import type { TableGame } from '../../table/types';
import { UnoBoard } from './UnoBoard';
import { UnoCover } from './UnoCover';
import { UnoRules } from './UnoRules';
import { UnoSettings } from './UnoSettings';

const game: TableGame = { id: 'uno', Board: UnoBoard, Rules: UnoRules, Settings: UnoSettings, Cover: UnoCover };
export default game;
