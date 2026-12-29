import { RAIL_LONGEST_BONUS, RAIL_ROUTE_POINTS, RAIL_TRAINS } from '@district-noir/shared';

export function RailRules() {
  return (
    <>
      <p>Prends des routes entre les villes pour relier les destinations de tes billets. Tu as {RAIL_TRAINS} wagons.</p>
      <section>
        <h2 className="title title--section">À ton tour, un choix</h2>
        <p>
          <strong>Prendre deux cartes</strong>, visibles ou dans la pioche. Une locomotive visible compte pour deux.
        </p>
        <p>
          <strong>Prendre une route</strong> : touche-la sur la carte et paie autant de cartes de sa couleur qu’elle a de
          cases. Une route grise accepte n’importe quelle couleur. La locomotive est un joker.
        </p>
        <p>
          <strong>Tirer trois billets</strong> et en garder au moins un.
        </p>
      </section>
      <section>
        <h2 className="title title--section">Points des routes</h2>
        <ul className="rail-points">
          {Object.entries(RAIL_ROUTE_POINTS).map(([length, points]) => (
            <li key={length}>
              <strong>{points}</strong> {length} wagon{Number(length) > 1 ? 's' : ''}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="title title--section">Fin de partie</h2>
        <p>Quand un joueur n’a plus que 2 wagons ou moins, chacun joue un dernier tour, lui compris.</p>
        <p>Chaque billet réussi ajoute ses points, chaque billet raté les retire. Le plus long chemin continu gagne {RAIL_LONGEST_BONUS} points.</p>
      </section>
      <section>
        <h2 className="title title--section">Doubles voies</h2>
        <p>À 2 ou 3 joueurs, une seule des deux voies peut être prise. À partir de 4, il faut deux joueurs différents.</p>
      </section>
    </>
  );
}
