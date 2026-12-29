import { LEVEL_LABELS } from '@district-noir/shared';

export function Level8Rules() {
  return (
    <>
      <p>Réussis les 8 niveaux avant les autres. Chaque niveau demande une combinaison à poser d’un seul coup.</p>
      <section>
        <h2 className="title title--section">Les niveaux</h2>
        <ol className="l8-levels">
          {LEVEL_LABELS.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ol>
        <p>Une suite et une paire se font avec toutes les couleurs. Il n’y a pas de lien entre 15 et 1.</p>
      </section>
      <section>
        <h2 className="title title--section">À ton tour</h2>
        <p>
          <strong>1. Prends une carte</strong> dans la pioche ou sur la défausse de n’importe quel joueur.
        </p>
        <p>
          <strong>2. Pose ton niveau</strong> si tu l’as. Ensuite, tu peux ajouter tes cartes aux combinaisons de tout le
          monde : touche ta carte, puis la combinaison.
        </p>
        <p>
          <strong>3. Défausse une carte.</strong>
        </p>
      </section>
      <section>
        <h2 className="title title--section">Cartes spéciales</h2>
        <p>
          <strong>Joker</strong> : remplace n’importe quelle carte.
        </p>
        <p>
          <strong>Passe</strong> : à la place de ta défausse, fait sauter le prochain tour d’un joueur.
        </p>
      </section>
      <section>
        <h2 className="title title--section">Fin de manche</h2>
        <p>Dès qu’un joueur n’a plus de cartes, il monte de 2 niveaux. Ceux qui ont posé montent d’un seul.</p>
        <p>Pose le niveau 8, ou termine une manche depuis le niveau 7, et tu gagnes.</p>
      </section>
    </>
  );
}
