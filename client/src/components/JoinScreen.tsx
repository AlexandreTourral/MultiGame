import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { LampScene } from './LampScene';
import { NameField } from './NameField';

const CODE_LENGTH = 6;

type JoinScreenProps = {
  name: string;
  onNameChange: (name: string) => void;
  initialCode: string;
  errorMessage: string | null;
  onBack: () => void;
  onJoin: (code: string) => void;
  /** Illustration au-dessus du formulaire. */
  scene?: ReactNode;
};

export function JoinScreen({
  name,
  onNameChange,
  initialCode,
  errorMessage,
  onBack,
  onJoin,
  scene = <LampScene figures={2} />,
}: JoinScreenProps) {
  const [code, setCode] = useState(initialCode.slice(0, CODE_LENGTH));
  const canJoin = code.length === CODE_LENGTH && name.trim().length > 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (canJoin) onJoin(code);
  };

  return (
    <main className="screen lobby">
      <button type="button" className="back-link" onClick={onBack}>
        ← Retour
      </button>
      <div className="lobby__scene">
        {scene}
      </div>
      <form className="lobby__content" onSubmit={submit}>
        <h1 className="title title--screen">Rejoindre une partie</h1>
        <NameField value={name} onChange={onNameChange} />
        <label className="field field--code">
          <span>Code à {CODE_LENGTH} caractères</span>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            placeholder="ABC123"
            maxLength={CODE_LENGTH}
            autoComplete="off"
            autoCapitalize="characters"
            aria-invalid={errorMessage ? true : undefined}
          />
        </label>
        {errorMessage && (
          <p className="form-error" role="alert">
            {errorMessage}
          </p>
        )}
        <button type="submit" className="btn btn--primary" disabled={!canJoin}>
          Entrer dans la partie
        </button>
      </form>
    </main>
  );
}
