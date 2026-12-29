import type { ComponentType, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { NameField } from '../../components/NameField';

type TableHomeProps = {
  title: string;
  Cover: ComponentType;
  name: string;
  onNameChange: (name: string) => void;
  errorMessage: string | null;
  onCreate: () => void;
  onJoin: () => void;
  onShowRules: () => void;
};

export function TableHome({ title, Cover, name, onNameChange, errorMessage, onCreate, onJoin, onShowRules }: TableHomeProps) {
  const hasName = name.trim().length > 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (hasName) onCreate();
  };

  return (
    <main className="screen tg-home">
      <div className="tg-home__art" aria-hidden="true">
        <Cover />
      </div>
      <Link to="/" className="back-link">
        ← Bibliothèque
      </Link>
      <h1 className="title tg-home__title">{title}</h1>
      <form className="tg-home__form" onSubmit={submit}>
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
