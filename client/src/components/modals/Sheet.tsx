import type { ReactNode } from 'react';

type SheetProps = {
  title: string;
  role?: 'dialog' | 'alertdialog';
  children: ReactNode;
  /** Plus large sur grand écran. */
  wide?: boolean;
};

/** Panneau qui monte du bas de l'écran, au-dessus de la table. */
export function Sheet({ title, role = 'dialog', children, wide }: SheetProps) {
  return (
    <div className="sheet-backdrop">
      <div className={wide ? 'sheet sheet--wide' : 'sheet'} role={role} aria-modal="true" aria-label={title}>
        <h2 className="title title--sheet">{title}</h2>
        {children}
      </div>
    </div>
  );
}
