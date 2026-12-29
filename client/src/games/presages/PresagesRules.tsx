import { FIRST_ABSOLUTE, PRESAGES_CARDS, PRESAGES_ROUNDS_TO_WIN } from '@district-noir/shared';
import { PresagesCard } from './PresagesCard';
import { PresagesCardInfo } from './PresagesCardInfo';

/** Les six Absolus ont le même effet : un seul suffit. */
const LISTED = PRESAGES_CARDS.filter((card) => card.value <= FIRST_ABSOLUTE);

export function PresagesRules() {
  return (
    <>
      <p>En équipe, débarrasse-toi de tes cartes. Dès qu’un joueur n’en a plus qu’une à la fin d’un tour, son équipe gagne la manche. Il faut {PRESAGES_ROUNDS_TO_WIN} manches.</p>
      <section>
        <h2 className="title title--section">Les équipes</h2>
        <p>Chacun reçoit un Absolu, de 30 à 35. Le plus fort et le plus faible jouent ensemble, contre les autres. À 6, il y a trois équipes de deux.</p>
        <p>Vous n’avez pas le droit de parler de vos cartes.</p>
      </section>
      <section>
        <h2 className="title title--section">Un tour</h2>
        <p>Chacun joue la carte qu’il veut, à tour de rôle. Les effets immédiats s’appliquent aussitôt, les autres quand tout le monde a joué, tous en même temps.</p>
        <p>La carte la plus forte remporte le tour et part à la défausse, avec celles que les effets désignent. Les autres reviennent dans la main de leur joueur.</p>
        <p>Le gagnant du tour commence le suivant. Si plusieurs joueurs finissent avec une seule carte, la plus forte l’emporte.</p>
      </section>
      <section>
        <h2 className="title title--section">Les cartes</h2>
        {LISTED.map(({ value }) => (
          <div key={value} className="rules__scoring presages-rule">
            <PresagesCard value={value} />
            <PresagesCardInfo value={value} />
          </div>
        ))}
        <p>L’Absolu existe en six exemplaires, de 30 à 35.</p>
      </section>
    </>
  );
}
