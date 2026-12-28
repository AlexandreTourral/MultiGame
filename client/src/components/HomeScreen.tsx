import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import skyline from '../assets/cards/ville.svg';
import { LampScene } from './LampScene';
import { NameField } from './NameField';

type HomeScreenProps = {
  name: string;
  onNameChange: (name: string) => void;
  errorMessage: string | null;
  onCreate: () => void;
  onJoin: () => void;
  onShowRules: () => void;
};

export function HomeScreen({ name, onNameChange, errorMessage, onCreate, onJoin, onShowRules }: HomeScreenProps) {
  const hasName = name.trim().length > 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (hasName) onCreate();
  };

  return (
    <main className="screen home">
      <div className="home__scene" aria-hidden="true">
        <img className="home__skyline" src={skyline} alt="" />
        <LampScene />
      </div>
      <Link to="/" className="back-link">
        ← Bibliothèque
      </Link>
      <h1 className="title home__title">
        District <span>Noir</span>
      </h1>
      <form className="home__form" onSubmit={submit}>
        <NameField value={name} onChange={onNameChange} />
        <button type="submit" className="btn btn--primary" disabled={!hasName}>
          Créer une partie
        </button>
        <button type="button" className="btn btn--secondary" onClick={onJoin}>
          Rejoindre avec un code
        </button>
        {errorMessage && (
          <p className="form-error" role="alert">
            {errorMessage}
          </p>
        )}
        <button type="button" className="text-button" onClick={onShowRules}>
          Comment jouer
        </button>
      </form>
    </main>
  );
}
