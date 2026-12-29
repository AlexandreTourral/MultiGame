import { useState } from 'react';

/** Partage ou copie l'invitation à une partie, avec le message à afficher ensuite. */
export function useInvite(title: string, path: string, code: string) {
  const [notice, setNotice] = useState<string | null>(null);

  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(done);
    } catch {
      setNotice('Copie impossible ici, donne le code de vive voix.');
    }
  };

  const invite = async () => {
    const url = `${window.location.origin}${path}?code=${code}`;
    if (!navigator.share) return copy(url, 'Lien d’invitation copié.');
    try {
      await navigator.share({ title, text: `Rejoins ma partie de ${title} avec le code ${code}`, url });
    } catch {
      // Partage annulé : rien à signaler.
    }
  };

  return { notice, invite, copyCode: () => copy(code, 'Code copié.') };
}
