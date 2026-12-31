import type { Card } from '@district-noir/shared';
import { SOUTIEN_LABELS } from '@district-noir/shared';
import { SOUTIEN_ORDER, signed } from '../game/cards';
import { summarizeHarvest } from '../game/score';

type HarvestTallyProps = { mine: Card[]; theirs: Card[]; onOpen: () => void };

/** Résumé compact des deux récoltes (téléphone) : l'adversaire au-dessus, moi en dessous. */
export function HarvestTally({ mine, theirs, onOpen }: HarvestTallyProps) {
  const a = summarizeHarvest(mine, theirs);
  const b = summarizeHarvest(theirs, mine);

  const columns = [
    ...SOUTIEN_ORDER.map((type) => ({
      id: type,
      label: SOUTIEN_LABELS[type],
      mine: String(a.soutiens[type].count),
      theirs: String(b.soutiens[type].count),
      leader: a.soutiens[type].points > 0 ? 'mine' : b.soutiens[type].points > 0 ? 'theirs' : null,
    })),
    {
      id: 'BONUS',
      label: 'Bonus',
      mine: signed(a.alliance.points + a.trahison.points),
      theirs: signed(b.alliance.points + b.trahison.points),
      leader: null,
    },
    { id: 'VILLE', label: 'Quartiers', mine: `${a.ville}/3`, theirs: `${b.ville}/3`, leader: null },
  ];

  return (
    <button type="button" className="tally" onClick={onOpen} aria-label="Voir le détail des récoltes">
      {columns.map((c) => (
        <span key={c.id} className="tally__column">
          <span data-slot={`theirs-${c.id}`} className={c.leader === 'theirs' ? 'tally__count tally__count--lead' : 'tally__count'}>
            {c.theirs}
          </span>
          <span className={`tally__label tally__label--${c.id.toLowerCase()}`}>{c.label}</span>
          <span data-slot={`mine-${c.id}`} className={c.leader === 'mine' ? 'tally__count tally__count--lead' : 'tally__count'}>
            {c.mine}
          </span>
        </span>
      ))}
    </button>
  );
}
