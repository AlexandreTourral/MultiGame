import type { ReactNode } from 'react';

type CardFrameProps = {
  className: string;
  label: string;
  /** Illustration qui remplit la carte. */
  art?: string;
  onClick?: () => void;
  selected?: boolean;
  children?: ReactNode;
};

/** Carte illustrée, cliquable ou non selon qu'on peut la jouer. */
export function CardFrame({ className, label, art, onClick, selected, children }: CardFrameProps) {
  const content = (
    <>
      {art && <img className="tg-card__art" src={art} alt="" draggable={false} />}
      {children}
    </>
  );
  return onClick ? (
    <button type="button" className={`tg-card ${className}`} onClick={onClick} aria-label={label} aria-pressed={selected}>
      {content}
    </button>
  ) : (
    <span className={`tg-card ${className}`} role="img" aria-label={label}>
      {content}
    </span>
  );
}
