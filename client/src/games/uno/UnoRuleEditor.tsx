import type { UnoRules } from '@district-noir/shared';
import { UNO_CHOICES, UNO_TOGGLES } from '@district-noir/shared';

type UnoRuleEditorProps = { rules: UnoRules; onChange: (rules: UnoRules) => void };

/** Un interrupteur par règle, puis les réglages à plusieurs valeurs. */
export function UnoRuleEditor({ rules, onChange }: UnoRuleEditorProps) {
  return (
    <div className="uno-editor">
      <fieldset>
        <legend className="title title--section">Partie</legend>
        {UNO_CHOICES.map(({ key, label, options }) => (
          <div key={key} className="uno-editor__choice" role="group" aria-label={label}>
            <span>{label}</span>
            <div className="uno-choices">
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className="uno-choice"
                  aria-pressed={rules[key] === option.value}
                  onClick={() => onChange({ ...rules, [key]: option.value })}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </fieldset>
      {UNO_TOGGLES.map((group) => (
        <fieldset key={group.title}>
          <legend className="title title--section">{group.title}</legend>
          {group.rules.map(({ key, label, help }) => (
            <label key={key} className="uno-toggle">
              <span>
                <b>{label}</b>
                {help}
              </span>
              <input type="checkbox" role="switch" checked={rules[key]} onChange={(e) => onChange({ ...rules, [key]: e.target.checked })} />
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}
