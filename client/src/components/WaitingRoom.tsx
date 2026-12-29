import { useInvite } from '../hooks/useInvite';
import { LampScene } from './LampScene';

type WaitingRoomProps = { code: string; errorMessage: string | null; onCancel: () => void };

export function WaitingRoom({ code, errorMessage, onCancel }: WaitingRoomProps) {
  const { notice, invite, copyCode } = useInvite('District Noir', '/district-noir', code);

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
        <button type="button" className="btn btn--secondary" onClick={copyCode}>
          Copier le code
        </button>
        <p className="lobby__notice" role="status">
          {errorMessage ?? notice}
        </p>
      </div>
    </main>
  );
}
