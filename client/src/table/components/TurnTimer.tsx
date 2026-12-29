type TurnTimerProps = {
  remainingMs: number;
  /** Largeur de départ de la barre, en pourcentage. */
  from?: number;
};

/** Barre qui se vide jusqu'à la fin du temps. À remonter avec une `key` quand le temps change. */
export function TurnTimer({ remainingMs, from = 100 }: TurnTimerProps) {
  return (
    <div className="tg-timer" aria-hidden="true">
      <span style={{ animationDuration: `${remainingMs}ms`, width: `${from}%` }} />
    </div>
  );
}
