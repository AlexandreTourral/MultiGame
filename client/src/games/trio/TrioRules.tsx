import { TRIO_MODES, readTrioRules } from '@district-noir/shared';
import { TrioCard } from './TrioCard';

export function TrioRules({ options }: { options?: unknown }) {
  const rules = options ? readTrioRules(options) : null;
  return (
    <>
      <p>Il y a 36 cartes : trois de chaque numéro, de 1 à 12. Retrouve les trois mêmes.</p>
      {rules && (
        <p>
          <strong>Cette partie&nbsp;:</strong> mode {TRIO_MODES.find((m) => m.id === rules.mode)!.label.toLowerCase()}
          {rules.teams ? ', en équipes à 4 ou 6 joueurs' : ''}.
        </p>
      )}
      <section>
        <h2 className="title title--section">À ton tour</h2>
        <p>Dévoile des cartes une par une. Tu peux choisir&nbsp;:</p>
        <p>
          <strong>La plus petite ou la plus grande</strong> carte d’un joueur, toi compris.
        </p>
        <p>
          <strong>Une carte du centre</strong>, au hasard ou de mémoire.
        </p>
        <p>Dès qu’un numéro est différent, ton tour s’arrête et tout repart à sa place. Trois numéros identiques : tu gagnes le trio.</p>
      </section>
      <section>
        <h2 className="title title--section">Gagner</h2>
        {TRIO_MODES.map(({ id, label, goal }) => (
          <p key={id}>
            <strong>{label}&nbsp;:</strong> {goal}.
          </p>
        ))}
        <div className="rules__scoring">
          <TrioCard value={7} />
          <p>
            <strong>Le trio de 7</strong>
            Il gagne la partie à lui tout seul.
          </p>
        </div>
        <div className="rules__scoring">
          <TrioCard value={5} links />
          <p>
            <strong>Trios liés</strong>
            Leur somme ou leur différence fait 7. Le 5 est lié au 2 et au 12 : c’est écrit en bas de la carte.
          </p>
        </div>
      </section>
      <section>
        <h2 className="title title--section">En équipes</h2>
        <p>Les partenaires partagent leurs trios, et il n’y a pas de cartes au centre. Au début, chacun peut échanger une carte en secret avec son partenaire.</p>
        <p>Quand une équipe gagne un trio, les autres peuvent refaire un échange.</p>
      </section>
    </>
  );
}
