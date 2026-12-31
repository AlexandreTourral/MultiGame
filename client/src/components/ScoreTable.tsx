import type { Card } from '@district-noir/shared';
import { SOUTIEN_LABELS } from '@district-noir/shared';
import { SOUTIEN_ORDER, signed } from '../game/cards';
import { summarizeHarvest } from '../game/score';

type ScoreTableProps = {
  mine: Card[];
  theirs: Card[];
  myName: string;
  theirName: string;
  /** Sur grand écran, les cartes prises volent vers les cases du tableau. */
  asHarvestTarget?: boolean;
  /** Fait tomber les lignes une à une, à cet intervalle (fin de partie). */
  rowStepMs?: number;
};

type Cell = { count?: string; value: string; tone: 'gain' | 'loss' | 'none' };
type Row = { id: string; label: string; mine: Cell; theirs: Cell };

function pointsCell(points: number, count?: number): Cell {
  return {
    count: count === undefined ? undefined : `×${count}`,
    value: signed(points),
    tone: points > 0 ? 'gain' : points < 0 ? 'loss' : 'none',
  };
}

export function ScoreTable({ mine, theirs, myName, theirName, asHarvestTarget, rowStepMs }: ScoreTableProps) {
  const a = summarizeHarvest(mine, theirs);
  const b = summarizeHarvest(theirs, mine);

  const rows: Row[] = [
    ...SOUTIEN_ORDER.map((type) => ({
      id: type,
      label: SOUTIEN_LABELS[type],
      mine: pointsCell(a.soutiens[type].points, a.soutiens[type].count),
      theirs: pointsCell(b.soutiens[type].points, b.soutiens[type].count),
    })),
    { id: 'SERIE', label: 'Série de 4', mine: pointsCell(a.serie), theirs: pointsCell(b.serie) },
    {
      id: 'BONUS',
      label: 'Alliances',
      mine: pointsCell(a.alliance.points, a.alliance.count),
      theirs: pointsCell(b.alliance.points, b.alliance.count),
    },
    {
      id: 'TRAHISON',
      label: 'Trahisons',
      mine: pointsCell(a.trahison.points, a.trahison.count),
      theirs: pointsCell(b.trahison.points, b.trahison.count),
    },
    {
      id: 'VILLE',
      label: 'Quartiers',
      mine: { value: `${a.ville}/3`, tone: 'none' },
      theirs: { value: `${b.ville}/3`, tone: 'none' },
    },
  ];

  const renderCell = (cell: Cell, slot: string) => (
    <td data-slot={asHarvestTarget ? slot : undefined}>
      {cell.count && <span className="score-table__count">{cell.count}</span>}
      <span className={`score-table__value score-table__value--${cell.tone}`}>{cell.value}</span>
    </td>
  );

  return (
    <table className={rowStepMs ? 'score-table score-table--animated' : 'score-table'}>
      <thead>
        <tr>
          <th scope="col">Majorités</th>
          <th scope="col">{myName}</th>
          <th scope="col">{theirName}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={row.id} style={rowStepMs ? { animationDelay: `${i * rowStepMs}ms` } : undefined}>
            <th scope="row">
              <span className={`swatch swatch--${row.id.toLowerCase()}`} />
              {row.label}
            </th>
            {renderCell(row.mine, `mine-${row.id}`)}
            {renderCell(row.theirs, `theirs-${row.id}`)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
