import type { UnoCard } from '@district-noir/shared';
import { readUnoRules } from '@district-noir/shared';
import { UnoCardFace } from './UnoCardFace';
import { UnoRuleSummary } from './UnoRuleSummary';

const SPECIALS: { card: UnoCard; title: string; text: string }[] = [
  { card: { id: 1, kind: 'draw2', color: 'blue', value: null }, title: '+2', text: 'Le suivant pioche 2 cartes et passe son tour.' },
  { card: { id: 2, kind: 'reverse', color: 'green', value: null }, title: 'Inversion', text: 'Le sens du jeu change. À deux, tu rejoues.' },
  { card: { id: 3, kind: 'skip', color: 'red', value: null }, title: 'Passe', text: 'Le suivant passe son tour.' },
  { card: { id: 4, kind: 'wild', color: null, value: null }, title: 'Joker', text: 'Se pose sur tout. Tu choisis la couleur.' },
  {
    card: { id: 5, kind: 'wild4', color: null, value: null },
    title: 'Joker +4',
    text: 'Le suivant pioche 4 cartes et passe. Permis seulement si tu n’as aucune carte de la couleur en cours… sauf si tu bluffes.',
  },
  {
    card: { id: 6, kind: 'shuffle', color: null, value: null },
    title: 'Grand mélange',
    text: 'En option : toutes les mains sont mélangées et redistribuées. Tu choisis la couleur.',
  },
];

export function UnoRules({ options }: { options?: unknown }) {
  return (
    <>
      <p>Débarrasse-toi de toutes tes cartes avant les autres.</p>
      <section>
        <h2 className="title title--section">{options ? 'Vos règles pour cette partie' : 'Vos règles maison'}</h2>
        {options ? (
          <UnoRuleSummary rules={readUnoRules(options)} />
        ) : (
          <p>Chacun joue au Uno à sa façon : dans le salon, l’hôte active ou coupe chaque règle avant de lancer la partie. Voici la règle officielle.</p>
        )}
      </section>
      <section>
        <h2 className="title title--section">À ton tour</h2>
        <p>Pose une carte de la même couleur, du même chiffre ou du même symbole que celle de la pile.</p>
        <p>Sinon, pioche une carte. Si elle convient, tu peux la jouer tout de suite.</p>
      </section>
      <section>
        <h2 className="title title--section">Cartes spéciales</h2>
        {SPECIALS.map(({ card, title, text }) => (
          <div key={card.id} className="rules__scoring">
            <UnoCardFace card={card} />
            <p>
              <strong>{title}</strong>
              {text}
            </p>
          </div>
        ))}
      </section>
      <section>
        <h2 className="title title--section">Contester un +4</h2>
        <p>Si c’était un bluff, son auteur pioche les 4 cartes et tu joues. Sinon, tu en pioches 6.</p>
      </section>
      <section>
        <h2 className="title title--section">Uno !</h2>
        <p>
          Appuie sur « Uno ! » au moment de jouer ton avant-dernière carte. Si tu oublies, les autres peuvent te faire
          piocher 2 cartes jusqu’à ce que le suivant joue.
        </p>
      </section>
      <section>
        <h2 className="title title--section">Points</h2>
        <p>Le gagnant de la manche marque les cartes des autres : leur chiffre, 20 par symbole, 50 par joker. Le premier à 500 points gagne.</p>
      </section>
    </>
  );
}
