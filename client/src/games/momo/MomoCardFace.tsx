import type { MomoCard } from '@district-noir/shared';

export function MomoCardFace({ card }: { card: MomoCard }) {
  switch (card.kind) {
    case 'required':
    case 'forbidden':
      return (
        <span
          className={`tg-card momo-card momo-card--${card.kind}`}
          role="img"
          aria-label={`${card.letter} ${card.kind === 'required' ? 'obligatoire' : 'interdit'}`}
        >
          <b>{card.letter}</b>
        </span>
      );
    case 'theme':
      return (
        <span className="tg-card momo-card momo-card--theme" role="img" aria-label={`Thème : ${card.themes.join(' ou ')}`}>
          <i>{card.themes.join(' ou ')}</i>
        </span>
      );
    case 'inversion':
      return (
        <span className="tg-card momo-card momo-card--inversion" role="img" aria-label="Inversion">
          <i>Inversion</i>
        </span>
      );
    case 'flash':
      return (
        <span className="tg-card momo-card momo-card--flash" role="img" aria-label="Flash">
          <svg viewBox="0 0 24 24">
            <path d="M14 1L4 14h7l-2 9 11-14h-7z" fill="currentColor" />
          </svg>
          <i>Flash</i>
        </span>
      );
  }
}
