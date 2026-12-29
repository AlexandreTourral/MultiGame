import type { UnoRules } from '@district-noir/shared';
import { UNO_CHOICES, UNO_TOGGLES } from '@district-noir/shared';

/** Règles en vigueur, d'un coup d'œil : les valeurs, puis les règles activées. */
export function UnoRuleSummary({ rules }: { rules: UnoRules }) {
  const choices = UNO_CHOICES.filter(({ key }) => (key !== 'unoPenalty' || rules.callUno) && (key !== 'scoring' || rules.target > 0));
  const active = UNO_TOGGLES.flatMap((group) => group.rules).filter(({ key }) => rules[key]);
  return (
    <ul className="uno-summary">
      {choices.map(({ key, label, options }) => (
        <li key={key}>
          {label}&nbsp;: <b>{options.find((o) => o.value === rules[key])!.label}</b>
        </li>
      ))}
      {active.map(({ key, label }) => (
        <li key={key} className="uno-summary__on">
          {label}
        </li>
      ))}
    </ul>
  );
}
