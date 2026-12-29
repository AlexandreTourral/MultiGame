import { useState } from 'react';
import type { FormEvent } from 'react';

type WordFormProps = { disabled: boolean; onSubmit: (word: string) => void };

export function WordForm({ disabled, onSubmit }: WordFormProps) {
  const [word, setWord] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!word.trim()) return;
    onSubmit(word.trim());
    setWord('');
  };
  return (
    <form className="momo-form" onSubmit={submit}>
      <input
        type="text"
        value={word}
        onChange={(e) => setWord(e.target.value)}
        disabled={disabled}
        placeholder={disabled ? 'Mot trouvé !' : 'Ton mot'}
        aria-label="Ton mot"
        maxLength={30}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        autoFocus
      />
      <button type="submit" className="btn btn--primary" disabled={disabled || !word.trim()}>
        Dire
      </button>
    </form>
  );
}
