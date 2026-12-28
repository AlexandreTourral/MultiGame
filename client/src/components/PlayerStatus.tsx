const CARDS_PER_ROUND = 5;

type PlayerStatusProps = { name: string; handCount: number; hasTaken: boolean; side: 'me' | 'opponent' };

/** Ce qu'il reste à faire dans la manche : 5 cartes à jouer et 1 prise. */
export function PlayerStatus({ name, handCount, hasTaken, side }: PlayerStatusProps) {
  return (
    <div className={`player player--${side}`}>
      <span className="player__name">{name}</span>
      <span className="player__status">
        <span className="pips" role="img" aria-label={`${handCount} cartes en main`}>
          {Array.from({ length: CARDS_PER_ROUND }, (_, i) => (
            <span key={i} className={i < handCount ? 'pip pip--on' : 'pip'} />
          ))}
          <span className={hasTaken ? 'pip pip--take' : 'pip pip--take pip--on'} />
        </span>
        <span>{hasTaken ? 'Prise faite' : 'Prise possible'}</span>
      </span>
    </div>
  );
}
