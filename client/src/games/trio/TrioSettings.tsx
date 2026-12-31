import type { TrioRules } from '@district-noir/shared';
import { TRIO_MODES, readTrioRules } from '@district-noir/shared';
import type { SettingsProps } from '../../table/types';

/** Mode de victoire et jeu en équipes, choisis dans le salon. */
export function TrioSettings({ options, onChange }: SettingsProps) {
  const rules = readTrioRules(options);
  const change = (next: Partial<TrioRules>) => onChange?.({ ...rules, ...next });
  const mode = TRIO_MODES.find((m) => m.id === rules.mode)!;

  return (
    <section className="tg-settings">
      <h2 className="title title--section">Règles</h2>
      <div className="tg-choices" role="group" aria-label="Mode de jeu">
        {TRIO_MODES.map(({ id, label }) => (
          <button key={id} type="button" className="tg-choice" aria-pressed={rules.mode === id} disabled={!onChange} onClick={() => change({ mode: id })}>
            {label}
          </button>
        ))}
      </div>
      <p>Pour gagner : {mode.goal}.</p>
      <label className="tg-toggle">
        <span>
          <b>Équipes de deux</b>À 4 ou 6 joueurs. On échange une carte en secret avec son partenaire.
        </span>
        <input type="checkbox" role="switch" checked={rules.teams} disabled={!onChange} onChange={(e) => change({ teams: e.target.checked })} />
      </label>
    </section>
  );
}
