import type { TableGame } from '../../table/types';
import { SkyjoBoard } from './SkyjoBoard';
import { SkyjoCover } from './SkyjoCover';
import { SkyjoRules } from './SkyjoRules';

const game: TableGame = { id: 'skyjo', Board: SkyjoBoard, Rules: SkyjoRules, Cover: SkyjoCover };
export default game;
