type SkyjoCardProps = {
  /** `null` : face cachée. */
  value: number | null;
  onClick?: () => void;
  label?: string;
};

function tone(value: number): string {
  if (value < 0) return 'negative';
  if (value === 0) return 'zero';
  if (value <= 4) return 'low';
  return value <= 8 ? 'mid' : 'high';
}

export function SkyjoCard({ value, onClick, label }: SkyjoCardProps) {
  const faces = (
    <span className={value === null ? 'skyjo-card__inner' : 'skyjo-card__inner skyjo-card__inner--up'}>
      <span className="skyjo-card__back" />
      <span className={`skyjo-card__front skyjo-card__front--${value === null ? 'zero' : tone(value)}`}>
        {value !== null && (
          <>
            <small>{value}</small>
            <b>{value}</b>
          </>
        )}
      </span>
    </span>
  );
  const name = label ?? (value === null ? 'Carte cachée' : `Carte ${value}`);
  return onClick ? (
    <button type="button" className="tg-card skyjo-card skyjo-card--playable" onClick={onClick} aria-label={name}>
      {faces}
    </button>
  ) : (
    <span className="tg-card skyjo-card" role="img" aria-label={name}>
      {faces}
    </span>
  );
}
