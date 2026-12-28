import { useState } from 'react';
import { LampScene } from './LampScene';

type WaitingRoomProps = { code: string; errorMessage: string | null; onCancel: () => void };

export function WaitingRoom({ code, errorMessage, onCancel }: WaitingRoomProps) {
  const [notice, setNotice] = useState<string | null>(null);

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(done);
    } catch {
      setNotice('Copie impossible ici, donne le code de vive voix.');
    }
  };

  const invite = async () => {
    const url = `${window.location.origin}/district-noir?code=${code}`;
    if (!navigator.share) return copy(url, 'Lien d’invitation copié.');
    try {
      await navigator.share({ title: 'District Noir', text: `Rejoins ma partie de District Noir avec le code ${code}`, url });
    } catch {
      // Partage annulé : rien à signaler.
    }
  };

  return (
    <main className="screen lobby">
      <button type="button" className="back-link" onClick={onCancel}>
        ← Annuler la partie
      </button>
      <div className="lobby__scene">
        <LampScene flicker />
      </div>
      <div className="lobby__content">
        <h1 className="title title--screen">En attente de ton adversaire</h1>
        <div className="ticket">
          <span>Code de la partie</span>
          <strong>{code}</strong>
        </div>
        <button type="button" className="btn btn--primary" onClick={invite}>
          Envoyer l’invitation
        </button>
        <button type="button" className="btn btn--secondary" onClick={() => copy(code, 'Code copié.')}>
          Copier le code
        </button>
        <p className="lobby__notice" role="status">
          {errorMessage ?? notice}
        </p>
      </div>
    </main>
  );
}
