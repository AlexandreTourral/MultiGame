import { presagesCard } from '@district-noir/shared';
import type { PresagesColor } from '@district-noir/shared';
import { TimingIcon } from './PresagesCard';

const COLOR_NAMES: Record<PresagesColor, string> = { green: 'verte', yellow: 'jaune', red: 'rouge', blue: 'bleue' };

/** Couleur, moment et effet d'une carte, en toutes lettres. */
export function PresagesCardInfo({ value }: { value: number }) {
  const { name, colors, timing, text } = presagesCard(value);
  return (
    <p className="presages-info">
      <strong>
        {name} · {value}
      </strong>
      <span>
        <TimingIcon timing={timing} />
        {colors.length > 1 ? 'De toutes les couleurs' : `Carte ${COLOR_NAMES[colors[0]]}`}, {timing === 'instant' ? 'effet immédiat' : 'effet en fin de tour'}
      </span>
      {text}
    </p>
  );
}
