import type { Card } from '@district-noir/shared';
import { signed } from '../game/cards';

/** Éclat affiché après une prise : rouge pour les Trahisons, vert pour les Alliances. */
export function TakeEffect({ taken }: { taken: Card[] }) {
  const sum = (type: Card['type']) =>
    taken.filter((c) => c.type === type).reduce((total, c) => total + (c.pointValue ?? 0), 0);
  const gain = sum('ALLIANCE');
  const loss = sum('TRAHISON');
  if (!gain && !loss) return null;

  return (
    <div className={loss ? 'take-effect take-effect--loss' : 'take-effect'} aria-hidden="true">
      {gain > 0 && <span className="take-effect__points take-effect__points--gain">{signed(gain)}</span>}
      {loss < 0 && <span className="take-effect__points take-effect__points--loss">{signed(loss)}</span>}
    </div>
  );
}
