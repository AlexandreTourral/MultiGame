import { Sheet } from './Sheet';

export function DisconnectSheet({ opponentName, onLeave }: { opponentName: string; onLeave: () => void }) {
  return (
    <Sheet title={`${opponentName} a perdu la connexion`} role="alertdialog">
      <p className="sheet__text">La partie est gardée. Elle reprendra au même endroit dès son retour.</p>
      <button type="button" className="btn btn--secondary" onClick={onLeave}>
        Quitter la partie
      </button>
    </Sheet>
  );
}
