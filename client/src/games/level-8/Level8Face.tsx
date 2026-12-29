import type { Level8Card, Level8Color } from '@district-noir/shared';

const COLOR_NAMES: Record<Level8Color, string> = {
  red: 'rouge',
  orange: 'orange',
  yellow: 'jaune',
  green: 'vert',
  blue: 'bleu',
  purple: 'violet',
};

/** Une forme par couleur, pour les distinguer sans se fier à la teinte. */
const SHAPES: Record<Level8Color, string> = {
  red: 'M10 2l8 8-8 8-8-8z',
  orange: 'M10 2l8.5 15h-17z',
  yellow: 'M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L1.3 7.8l6.1-.7z',
  green: 'M3 3h14v14H3z',
  blue: 'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  purple: 'M6 2.5h8l4 7.5-4 7.5H6L2 10z',
};

type Level8FaceProps = { card: Level8Card; selected?: boolean; marked?: boolean; onClick?: () => void };

export function Level8Face({ card, selected, marked, onClick }: Level8FaceProps) {
  const label =
    card.kind === 'joker' ? 'Joker' : card.kind === 'skip' ? 'Carte Passe' : `${card.value} ${COLOR_NAMES[card.color!]}`;
  const classes = ['tg-card', 'l8-card', `l8-card--${card.color ?? card.kind}`];
  if (selected) classes.push('l8-card--selected');
  if (marked) classes.push('l8-card--marked');
  const face =
    card.kind === 'number' ? (
      <>
        <b>{card.value}</b>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d={SHAPES[card.color!]} fill="currentColor" />
        </svg>
      </>
    ) : (
      <i>{card.kind === 'joker' ? 'Joker' : 'Passe'}</i>
    );
  return onClick ? (
    <button type="button" className={classes.join(' ')} onClick={onClick} aria-label={label} aria-pressed={selected}>
      {face}
    </button>
  ) : (
    <span className={classes.join(' ')} role="img" aria-label={label}>
      {face}
    </span>
  );
}
