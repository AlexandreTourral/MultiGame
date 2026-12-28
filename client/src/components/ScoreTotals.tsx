export function ScoreTotals({ mine, theirs }: { mine: number; theirs: number }) {
  return (
    <div className="score-totals">
      <span>Total provisoire</span>
      <strong>{mine}</strong>
      <strong>{theirs}</strong>
    </div>
  );
}
