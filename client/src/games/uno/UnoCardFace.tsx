import type { UnoCard } from '@district-noir/shared';

const COLOR_NAMES = { red: 'rouge', yellow: 'jaune', green: 'vert', blue: 'bleu' };

function cardLabel(card: UnoCard): string {
  const color = card.color ? ` ${COLOR_NAMES[card.color]}` : '';
  const kinds = { number: `${card.value}`, skip: 'Passe', reverse: 'Inversion', draw2: '+2', wild: 'Joker', wild4: 'Joker +4' };
  return kinds[card.kind] + color;
}

/** Symbole central, dessiné pour ne pas dépendre d'une police d'émojis. */
function Symbol({ card }: { card: UnoCard }) {
  switch (card.kind) {
    case 'number':
      return <b>{card.value}</b>;
    case 'draw2':
      return <b>+2</b>;
    case 'skip':
      return (
        <svg viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" strokeWidth="5" />
          <path d="M10.5 29.5l19-19" stroke="currentColor" strokeWidth="5" />
        </svg>
      );
    case 'reverse':
      return (
        <svg viewBox="0 0 40 40" fill="currentColor">
          <path d="M10 36V17H3L14 4l11 13h-7v19z" transform="translate(-1)" />
          <path d="M30 4v19h7L26 36 15 23h7V4z" transform="translate(1)" opacity="0.6" />
        </svg>
      );
    default:
      return (
        <span className="uno-card__wheel">
          {card.kind === 'wild4' && <b>+4</b>}
        </span>
      );
  }
}

type UnoCardFaceProps = { card: UnoCard; dimmed?: boolean; onClick?: () => void };

export function UnoCardFace({ card, dimmed, onClick }: UnoCardFaceProps) {
  const className = `tg-card uno-card uno-card--${card.color ?? 'wild'}${dimmed ? ' tg-card--dimmed' : ''}`;
  const corner = card.kind === 'number' ? card.value : card.kind === 'draw2' ? '+2' : card.kind === 'wild4' ? '+4' : null;
  const face = (
    <>
      <span className="uno-card__stripe" />
      {corner !== null && <small>{corner}</small>}
      <span className="uno-card__symbol">
        <Symbol card={card} />
      </span>
    </>
  );
  return onClick ? (
    <button type="button" className={className} onClick={onClick} aria-label={cardLabel(card)}>
      {face}
    </button>
  ) : (
    <span className={className} role="img" aria-label={cardLabel(card)}>
      {face}
    </span>
  );
}
