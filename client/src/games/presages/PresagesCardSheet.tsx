import { useState } from 'react';
import { presagesCard } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import { PresagesCard, PresagesCardEffect } from './PresagesCard';

type PresagesCardSheetProps = {
  value: number;
  /** Retourne la carte dès l'ouverture. */
  showEffect: boolean;
  onClose: () => void;
};

/** Une carte en grand, qui se retourne pour montrer son effet. */
export function PresagesCardSheet({ value, showEffect, onClose }: PresagesCardSheetProps) {
  const [flipped, setFlipped] = useState(showEffect);
  return (
    <Sheet title={`${presagesCard(value).name} · ${value}`}>
      <div className={flipped ? 'presages-flip presages-flip--turned' : 'presages-flip'}>
        <div className="presages-flip__inner">
          <div className="presages-flip__side" aria-hidden={flipped}>
            <PresagesCard value={value} />
          </div>
          <div className="presages-flip__side presages-flip__side--back" aria-hidden={!flipped}>
            <PresagesCardEffect value={value} />
          </div>
        </div>
      </div>
      <button type="button" className="btn btn--primary" onClick={() => setFlipped(!flipped)}>
        {flipped ? 'Voir l’image' : 'Voir les effets'}
      </button>
      <button type="button" className="btn btn--secondary" onClick={onClose}>
        Fermer
      </button>
    </Sheet>
  );
}
