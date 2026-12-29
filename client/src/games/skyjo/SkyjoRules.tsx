import { SKYJO_END_SCORE } from '@district-noir/shared';
import { SkyjoCard } from './SkyjoCard';

export function SkyjoRules() {
  return (
    <>
      <p>Aie le moins de points possible. La partie s’arrête quand quelqu’un atteint {SKYJO_END_SCORE} points.</p>
      <section>
        <h2 className="title title--section">Au départ</h2>
        <p>Tu as 12 cartes cachées, de −2 à 12. Retournes-en deux : la plus haute somme commence.</p>
      </section>
      <section>
        <h2 className="title title--section">À ton tour</h2>
        <p>
          <strong>Prends la défausse</strong> et échange-la avec une de tes cartes, visible ou cachée.
        </p>
        <p>
          <strong>Ou pioche.</strong> Garde la carte en l’échangeant, ou défausse-la et retourne une carte cachée.
        </p>
      </section>
      <section>
        <h2 className="title title--section">Colonnes</h2>
        <div className="tg-rules__cards">
          {[9, 9, 9].map((value, i) => (
            <SkyjoCard key={i} value={value} />
          ))}
        </div>
        <p>Trois cartes identiques et visibles dans une même colonne sont retirées : elles ne comptent plus.</p>
      </section>
      <section>
        <h2 className="title title--section">Fin de manche</h2>
        <p>Dès qu’un joueur a tout retourné, les autres jouent un dernier tour, puis tout est dévoilé.</p>
        <p>Si celui qui a fini n’a pas, seul, le plus petit score, ses points de la manche sont doublés.</p>
      </section>
    </>
  );
}
