import type { ReactNode } from 'react';

type SheetProps = { title: string; role?: 'dialog' | 'alertdialog'; children: ReactNode };

/** Panneau qui monte du bas de l'écran, au-dessus de la table. */
export function Sheet({ title, role = 'dialog', children }: SheetProps) {
  return (
    <div className="sheet-backdrop">
      <div className="sheet" role={role} aria-modal="true" aria-label={title}>
        <h2 className="title title--sheet">{title}</h2>
        {children}
      </div>
    </div>
  );
}
