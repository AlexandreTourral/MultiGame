import type { TableGame } from '../../table/types';
import { PresagesBoard } from './PresagesBoard';
import { PresagesCover } from './PresagesCover';
import { PresagesRules } from './PresagesRules';

const game: TableGame = { id: 'presages', Board: PresagesBoard, Rules: PresagesRules, Cover: PresagesCover };
export default game;
