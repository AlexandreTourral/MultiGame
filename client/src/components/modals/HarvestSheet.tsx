import type { Card } from '@district-noir/shared';
import { summarizeHarvest } from '../../game/score';
import { ScoreTable } from '../ScoreTable';
import { ScoreTotals } from '../ScoreTotals';
import { Sheet } from './Sheet';

type HarvestSheetProps = { mine: Card[]; theirs: Card[]; myName: string; theirName: string; onClose: () => void };

export function HarvestSheet({ mine, theirs, myName, theirName, onClose }: HarvestSheetProps) {
  return (
    <Sheet title="Si la partie s’arrêtait là">
      <ScoreTable mine={mine} theirs={theirs} myName={myName} theirName={theirName} />
      <ScoreTotals mine={summarizeHarvest(mine, theirs).total} theirs={summarizeHarvest(theirs, mine).total} />
      <button type="button" className="btn btn--primary" onClick={onClose} autoFocus>
        Revenir à la table
      </button>
    </Sheet>
  );
}
