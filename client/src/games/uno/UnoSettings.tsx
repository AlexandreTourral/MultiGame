import { useState } from 'react';
import type { UnoRules } from '@district-noir/shared';
import { UNO_PRESETS, readUnoRules, sameUnoRules } from '@district-noir/shared';
import { Sheet } from '../../components/modals/Sheet';
import type { SettingsProps } from '../../table/types';
import { UnoRuleEditor } from './UnoRuleEditor';
import { UnoRuleSummary } from './UnoRuleSummary';

/** Règles choisies dans le salon : un préréglage, puis chaque règle une par une. */
export function UnoSettings({ options, onChange }: SettingsProps) {
  const [open, setOpen] = useState(false);
  const rules = readUnoRules(options);
  const preset = UNO_PRESETS.find((p) => sameUnoRules(p.rules, rules));
  const change = onChange as ((rules: UnoRules) => void) | undefined;

  return (
    <section className="uno-settings">
      <h2 className="title title--section">Règles{preset ? '' : ' sur mesure'}</h2>
      {change ? (
        <div className="uno-choices" role="group" aria-label="Préréglages">
          {UNO_PRESETS.map((p) => (
            <button key={p.id} type="button" className="uno-choice" aria-pressed={p === preset} onClick={() => change(p.rules)}>
              {p.label}
            </button>
          ))}
        </div>
      ) : (
        preset && <p className="uno-settings__preset">{preset.label}</p>
      )}
      <UnoRuleSummary rules={rules} />
      {change && (
        <button type="button" className="btn btn--secondary" onClick={() => setOpen(true)}>
          Choisir chaque règle
        </button>
      )}
      {open && change && (
        <Sheet title="Tes règles du Uno" wide>
          <UnoRuleEditor rules={rules} onChange={change} />
          <button type="button" className="btn btn--primary uno-settings__done" onClick={() => setOpen(false)}>
            C’est bon
          </button>
        </Sheet>
      )}
    </section>
  );
}
