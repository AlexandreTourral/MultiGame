type ActionBarProps = {
  takeable: number;
  canTake: boolean;
  hasTaken: boolean;
  handIsEmpty: boolean;
  isMyTurn: boolean;
  selectedName: string | null;
  onTake: () => void;
  onPlay: () => void;
};

/** Les deux actions possibles d'un tour, toujours à portée de pouce. */
export function ActionBar(props: ActionBarProps) {
  const { takeable, canTake, hasTaken, handIsEmpty, isMyTurn, selectedName, onTake, onPlay } = props;
  const takeLabel = hasTaken
    ? 'Prise déjà faite'
    : takeable === 0
      ? 'Ligne vide'
      : takeable === 1
        ? 'Prendre la carte'
        : `Prendre les ${takeable}`;

  return (
    <div className="actions">
      <button
        type="button"
        className={canTake && !selectedName ? 'btn btn--primary' : 'btn btn--secondary'}
        disabled={!canTake}
        onClick={onTake}
      >
        {takeLabel}
      </button>
      {!handIsEmpty && (
        <button
          type="button"
          className={selectedName ? 'btn btn--primary' : 'btn btn--secondary'}
          disabled={!isMyTurn || !selectedName}
          onClick={onPlay}
        >
          {selectedName ? `Jouer ${selectedName}` : 'Choisis une carte'}
        </button>
      )}
    </div>
  );
}
