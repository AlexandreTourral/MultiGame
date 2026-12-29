import type { Flip7Special } from '@district-noir/shared';
import { FLIP7_BONUS, FLIP7_TARGET_SCORE } from '@district-noir/shared';
import { ModifierCard, SpecialCard } from './Flip7Card';
import { SPECIAL_LABELS } from './labels';

const SPECIALS: { special: Flip7Special; text: string }[] = [
  { special: 'FREEZE', text: 'Le joueur choisi s’arrête et garde ses points.' },
  { special: 'FLIP3', text: 'Le joueur choisi retourne 3 cartes d’affilée.' },
  { special: 'SECOND', text: 'Annule ton prochain doublon. Une seule à la fois : la deuxième se donne.' },
];

export function Flip7Rules() {
  return (
    <>
      <p>Retourne des cartes sans jamais tomber deux fois sur le même numéro. Premier à {FLIP7_TARGET_SCORE} points.</p>
      <section>
        <h2 className="title title--section">À ton tour</h2>
        <p>
          <strong>Encore une</strong> : si le numéro est déjà devant toi, tu sautes et marques 0.
        </p>
        <p>
          <strong>Je m’arrête</strong> : tu gardes la somme de tes cartes.
        </p>
        <p>Il y a douze 12, onze 11, dix 10… et un seul 1 : les gros numéros rapportent plus et font sauter plus vite.</p>
      </section>
      <section>
        <h2 className="title title--section">Flip 7</h2>
        <p>Sept numéros différents arrêtent la manche pour tout le monde et te donnent {FLIP7_BONUS} points de plus.</p>
      </section>
      <section>
        <h2 className="title title--section">Cartes action</h2>
        {SPECIALS.map(({ special, text }) => (
          <div key={special} className="rules__scoring">
            <SpecialCard special={special} />
            <p>
              <strong>{SPECIAL_LABELS[special]}</strong>
              {text}
            </p>
          </div>
        ))}
        <div className="rules__scoring">
          <ModifierCard value="x2" />
          <p>
            <strong>Bonus</strong>
            ×2 double tes numéros, puis on ajoute les +2 à +10. Un bonus ne fait jamais sauter.
          </p>
        </div>
      </section>
    </>
  );
}
