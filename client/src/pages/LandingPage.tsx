import { Link } from 'react-router-dom';
import { GAMES } from '../games/registry';
import '../styles/landing.css';

/** Au-delà, le titre est affiché plus petit pour tenir sur l'affiche. */
const LONG_TITLE = 14;

export function LandingPage() {
  return (
    <div className="landing-screen">
      <header className="landing-hero">
        <h1 className="landing-title">MultiGame</h1>
        <p className="landing-subtitle">Choisis un jeu, invite quelqu’un, joue.</p>
      </header>

      <div className="landing-grid">
        {GAMES.map((game) =>
          game.available ? (
            <Link key={game.id} to={game.path} className="game-card game-card--available">
              {game.Cover && <game.Cover />}
              <div className="game-card__header">
                <h2 className={game.title.length > LONG_TITLE ? 'game-card__title game-card__title--long' : 'game-card__title'}>
                  {game.title}
                </h2>
                {game.tags && (
                  <div className="game-card__tags">
                    {game.tags.map((tag) => (
                      <span key={tag} className="game-card__tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <p className="game-card__subtitle">{game.subtitle}</p>
              <span className="game-card__cta">Jouer</span>
            </Link>
          ) : (
            <div key={game.id} className="game-card game-card--unavailable">
              <div className="game-card__header">
                <h2 className="game-card__title">{game.title}</h2>
                <span className="game-card__badge">Bientôt disponible</span>
              </div>
              <p className="game-card__subtitle">{game.subtitle}</p>
            </div>
          ),
        )}
        <div className="game-card game-card--soon">Prochain jeu bientôt disponible</div>
      </div>
    </div>
  );
}
