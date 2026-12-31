const CARDS_PER_ROUND = 5;

type PlayerStatusProps = { name: string; handCount: number; hasTaken: boolean; startedRound: boolean; side: 'me' | 'opponent' };

/** Ce qu'il reste à faire dans la manche, avec une pastille jaune pour le joueur qui l'a commencée. */
export function PlayerStatus({ name, handCount, hasTaken, startedRound, side }: PlayerStatusProps) {
  return (
    <div className={`player player--${side}`}>
      <span className="player__name">{name}</span>
      <span className="player__status">
        <span className="pips" role="img" aria-label={`${handCount} cartes en main`}>
          {Array.from({ length: CARDS_PER_ROUND }, (_, i) => (
            <span key={i} className={i < handCount ? 'pip pip--on' : 'pip'} />
          ))}
        </span>
        {startedRound && (
          <span className="starter-dot" role="img" aria-label="A commencé la manche" title="A commencé la manche">
            1
          </span>
        )}
        <span>{hasTaken ? 'Prise faite' : 'Prise possible'}</span>
      </span>
    </div>
  );
}
