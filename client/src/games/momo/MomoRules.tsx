import type { MomoCard } from '@district-noir/shared';
import { MOMO_ROUNDS_TO_WIN } from '@district-noir/shared';
import { MomoCardFace } from './MomoCardFace';

const CARDS: { card: MomoCard; title: string; text: string }[] = [
  { card: { kind: 'required', letter: 'R' }, title: 'Bleue', text: 'Le mot doit contenir cette lettre. Deux R bleus : il en faut deux.' },
  { card: { kind: 'forbidden', letter: 'E' }, title: 'Rouge', text: 'Le mot ne doit pas contenir cette lettre.' },
  { card: { kind: 'theme', themes: ['Animal'] }, title: 'Thème', text: 'Le mot doit être dans le thème. S’il y en a plusieurs, un seul suffit.' },
  { card: { kind: 'inversion' }, title: 'Inversion', text: 'Les bleues deviennent rouges, et l’inverse. Deux inversions s’annulent.' },
  { card: { kind: 'flash' }, title: 'Flash', text: 'Le premier qui répond arrête le tour et choisit qui ramasse.' },
];

export function MomoRules() {
  return (
    <>
      <p>Trouve vite un mot qui respecte toutes les cartes. Ramasse le moins de cartes possible.</p>
      <section>
        <h2 className="title title--section">Un tour</h2>
        <p>Une carte par joueur apparaît au centre. Écris un mot qui convient, sans attendre ton tour.</p>
        <p>Le dernier à répondre, ou le premier dont le mot enfreint les lettres, ramasse tout.</p>
        <p>Dès qu’un joueur a trouvé, il reste 15 secondes aux autres. Si personne ne trouve, les cartes attendent le prochain perdant.</p>
      </section>
      <section>
        <h2 className="title title--section">Les cartes</h2>
        {CARDS.map(({ card, title, text }) => (
          <div key={title} className="rules__scoring">
            <MomoCardFace card={card} />
            <p>
              <strong>{title}</strong>
              {text}
            </p>
          </div>
        ))}
        <p>Une même lettre en bleu et en rouge s’annule.</p>
      </section>
      <section>
        <h2 className="title title--section">Les mots</h2>
        <p>Ils sont vérifiés dans un dictionnaire français, accords et conjugaisons compris. Une faute de frappe ne coûte rien.</p>
        <p>Pas deux fois la même racine dans un tour : après « chant », pas de « chanter ».</p>
        <p>Avec un thème, tout est accepté, même les noms propres, mais les autres peuvent contester ton mot.</p>
      </section>
      <section>
        <h2 className="title title--section">Gagner</h2>
        <p>Après 12 tours, le joueur qui a ramassé le moins de cartes gagne la manche. Il faut {MOMO_ROUNDS_TO_WIN} manches.</p>
        <p>À deux, on joue 11 tours de 4 cartes, et il faut trouver deux mots.</p>
      </section>
    </>
  );
}
