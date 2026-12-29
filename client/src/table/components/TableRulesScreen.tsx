import type { ReactNode } from 'react';

export function TableRulesScreen({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  return (
    <main className="screen rules">
      <button type="button" className="back-link" onClick={onBack}>
        ← Retour
      </button>
      <h1 className="title title--screen">Comment jouer</h1>
      <div className="tg-rules">{children}</div>
    </main>
  );
}
