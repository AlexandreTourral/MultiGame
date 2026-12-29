import type { UnoCard } from '@district-noir/shared';
import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';
import { colorLabel } from './colors';

const ART = artByName(import.meta.glob<string>('../../assets/uno/*.svg', { eager: true, query: '?no-inline', import: 'default' }));
const JOKER_ART = { wild: ART.joker, wild4: ART['joker-4'], shuffle: ART.melange };

function cardLabel(card: UnoCard): string {
  const kinds = {
    number: `${card.value}`,
    skip: 'Passe',
    reverse: 'Inversion',
    draw2: '+2',
    wild: 'Joker',
    wild4: 'Joker +4',
    shuffle: 'Grand mélange',
  };
  return card.color ? `${kinds[card.kind]} ${colorLabel(card.color).toLowerCase()}` : kinds[card.kind];
}

/** Chiffre ou symbole de la carte, en grand au centre comme en petit dans les coins. */
function Mark({ card }: { card: UnoCard }) {
  switch (card.kind) {
    case 'number':
      return <b className={card.value === 6 || card.value === 9 ? 'uno-card__underlined' : undefined}>{card.value}</b>;
    case 'draw2':
      return <b>+2</b>;
    case 'wild4':
      return <b>+4</b>;
    case 'skip':
      return (
        <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="6">
          <circle cx="20" cy="20" r="15" />
          <path d="M9.5 30.5l21-21" />
        </svg>
      );
    case 'reverse':
      return (
        <svg viewBox="0 0 40 40" fill="currentColor">
          <path d="M12 38V15H5L15.5 2L26 15H19V31Z" transform="translate(-3)" />
          <path d="M12 38V15H5L15.5 2L26 15H19V31Z" transform="rotate(180 20 20) translate(-3)" />
        </svg>
      );
    default:
      return null;
  }
}

type UnoCardFaceProps = { card: UnoCard; dimmed?: boolean; onClick?: () => void };

export function UnoCardFace({ card, dimmed, onClick }: UnoCardFaceProps) {
  const isJoker = card.kind === 'wild' || card.kind === 'wild4' || card.kind === 'shuffle';
  return (
    <CardFrame
      className={`uno-card uno-card--${card.color ?? 'wild'}${dimmed ? ' tg-card--dimmed' : ''}`}
      label={cardLabel(card)}
      art={isJoker ? JOKER_ART[card.kind as keyof typeof JOKER_ART] : ART[card.color!]}
      onClick={onClick}
    >
      <span className="uno-card__corner">
        <Mark card={card} />
      </span>
      {!isJoker && (
        <span className="uno-card__center">
          <Mark card={card} />
        </span>
      )}
      <span className="uno-card__corner uno-card__corner--end">
        <Mark card={card} />
      </span>
    </CardFrame>
  );
}

export function UnoCardBack({ onClick }: { onClick?: () => void }) {
  return <CardFrame className="uno-card uno-back" label={onClick ? 'Piocher' : 'Pioche'} art={ART.dos} onClick={onClick} />;
}
