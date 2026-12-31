import type { Card } from '@district-noir/shared';
import { CampToken } from './CampToken';
import { GameCard } from './GameCard';

const LINE: Card[] = [
  { id: 'r1', type: 'SOUTIEN', soutienType: 'SBIRE' },
  { id: 'r2', type: 'TRAHISON', pointValue: -1 },
  { id: 'r3', type: 'SOUTIEN', soutienType: 'CAID' },
  { id: 'r4', type: 'ALLIANCE', pointValue: 3 },
  { id: 'r5', type: 'SOUTIEN', soutienType: 'INFORMATEUR' },
];
const QUARTIERS: Card[] = ([1, 2, 3] as const).map((variant) => ({ id: `v${variant}`, type: 'VILLE', variant }));
const SCORING: { card: Card; title: string; text: string }[] = [
  {
    card: { id: 's1', type: 'SOUTIEN', soutienType: 'CAID' },
    title: 'Soutiens',
    text: 'Dans chaque famille, qui en a le plus marque sa valeur : 5, 6, 7 ou 8. À égalité, personne ne marque.',
  },
  {
    card: { id: 's2', type: 'SOUTIEN', soutienType: 'PICKPOCKET' },
    title: 'Série',
    text: 'Chaque lot complet des 4 familles : +5.',
  },
  { card: { id: 's3', type: 'ALLIANCE', pointValue: 3 }, title: 'Alliances', text: '+2, +3 ou +4 par carte.' },
  { card: { id: 's4', type: 'TRAHISON', pointValue: -2 }, title: 'Trahisons', text: '−1, −2 ou −3 par carte.' },
];

export function RulesScreen({ onBack }: { onBack: () => void }) {
  return (
    <main className="screen rules">
      <button type="button" className="back-link" onClick={onBack}>
        ← Retour
      </button>
      <h1 className="title title--screen">Comment jouer</h1>
      <p>Deux joueurs, 4 manches. Récupère les meilleures cartes de la ligne sans ramasser les Trahisons.</p>

      <section>
        <h2 className="title title--section">Qui commence</h2>
        <div className="rules__camps">
          <CampToken camp="BLANC" />
          <CampToken camp="NOIR" />
        </div>
        <p>Chaque joueur a une face du jeton, Blanc ou Noir. Le lancer désigne celui qui commence la partie.</p>
        <p>
          Ensuite, on commence une manche chacun son tour. La pastille jaune <span className="starter-dot rules__dot">1</span>{' '}
          est à côté du joueur qui a commencé la manche.
        </p>
      </section>

      <section>
        <h2 className="title title--section">À ton tour, deux choix</h2>
        <div className="rules__cards">
          {LINE.map((card) => (
            <GameCard key={card.id} card={card} />
          ))}
        </div>
        <p>
          <strong>Jouer une carte</strong> de ta main au bout de la ligne.
        </p>
        <p>
          <strong>Prendre les 5 dernières</strong> cartes, celles qui sont dans la lumière. Une seule fois par manche.
        </p>
        <p>Chaque manche compte 6 actions chacun : 5 cartes à jouer et 1 prise.</p>
      </section>

      <section>
        <h2 className="title title--section">Gagner sur-le-champ</h2>
        <div className="rules__cards">
          {QUARTIERS.map((card) => (
            <GameCard key={card.id} card={card} />
          ))}
        </div>
        <p>Réunis les 3 quartiers et la ville t’appartient : la partie s’arrête, tu as gagné.</p>
      </section>

      <section>
        <h2 className="title title--section">Sinon, on compte les points</h2>
        {SCORING.map(({ card, title, text }) => (
          <div key={card.id} className="rules__scoring">
            <GameCard card={card} />
            <p>
              <strong>{title}</strong>
              {text}
            </p>
          </div>
        ))}
      </section>

      <section>
        <h2 className="title title--section">À savoir</h2>
        <p>3 cartes sont retirées au hasard avant la partie. Il peut donc manquer un Quartier !</p>
        <p>
          En cas d’égalité aux points, la majorité de Caïds départage, puis celle de Sbires, de Pickpockets et
          d’Informateurs.
        </p>
      </section>
    </main>
  );
}
