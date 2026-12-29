/** Règles du Uno réglables avant la partie. Les valeurs par défaut suivent la règle officielle. */
export interface UnoRules {
  stackSame: boolean;
  stackMixed: boolean;
  deflect: boolean;
  challenge: boolean;
  freeWild4: boolean;
  playAfterPenalty: boolean;
  jumpIn: boolean;
  multiples: boolean;
  reverseReplay: boolean;
  drawUntil: boolean;
  playDrawn: boolean;
  forcePlay: boolean;
  sevenSwap: boolean;
  zeroRotate: boolean;
  shuffleCard: boolean;
  colorRoulette: boolean;
  callUno: boolean;
  noSpecialFinish: boolean;
  unoPenalty: number;
  handSize: number;
  turnSeconds: number;
  scoring: 'winner' | 'loser';
  /** 0 : une seule manche. */
  target: number;
}

export const OFFICIAL_UNO_RULES: UnoRules = {
  stackSame: false,
  stackMixed: false,
  deflect: false,
  challenge: true,
  freeWild4: false,
  playAfterPenalty: false,
  jumpIn: false,
  multiples: false,
  reverseReplay: true,
  drawUntil: false,
  playDrawn: true,
  forcePlay: false,
  sevenSwap: false,
  zeroRotate: false,
  shuffleCard: false,
  colorRoulette: false,
  callUno: true,
  noSpecialFinish: false,
  unoPenalty: 2,
  handSize: 7,
  turnSeconds: 0,
  scoring: 'winner',
  target: 500,
};

export const UNO_PRESETS: { id: string; label: string; rules: UnoRules }[] = [
  { id: 'official', label: 'Officielles', rules: OFFICIAL_UNO_RULES },
  {
    id: 'home',
    label: 'Entre amis',
    rules: { ...OFFICIAL_UNO_RULES, stackSame: true, freeWild4: true, challenge: false, noSpecialFinish: true, target: 0 },
  },
  {
    id: 'chaos',
    label: 'Chaos',
    rules: {
      ...OFFICIAL_UNO_RULES,
      stackSame: true,
      stackMixed: true,
      deflect: true,
      freeWild4: true,
      challenge: false,
      jumpIn: true,
      multiples: true,
      drawUntil: true,
      sevenSwap: true,
      zeroRotate: true,
      shuffleCard: true,
      unoPenalty: 4,
      target: 0,
    },
  },
];

type KeysOf<T> = { [K in keyof UnoRules]: UnoRules[K] extends T ? K : never }[keyof UnoRules];
export type UnoToggle = KeysOf<boolean>;
export type UnoChoice = Exclude<keyof UnoRules, UnoToggle>;

export const UNO_TOGGLES: { title: string; rules: { key: UnoToggle; label: string; help: string }[] }[] = [
  {
    title: 'Attaques',
    rules: [
      { key: 'stackSame', label: 'Cumuler les +2 et les +4', help: 'Réponds à un +2 par un +2, à un +4 par un +4 : le suivant prend le total.' },
      { key: 'stackMixed', label: 'Mélanger +2 et +4', help: 'Un +4 répond à un +2, et un +2 de la bonne couleur à un +4.' },
      { key: 'deflect', label: 'Contrer un +2', help: 'Une Inversion de la même couleur le renvoie, une Passe le fait glisser au suivant.' },
      { key: 'freeWild4', label: '+4 à tout moment', help: 'Même si tu as une carte de la couleur demandée.' },
      { key: 'challenge', label: 'Contester un +4', help: 'Bluff démasqué : son auteur pioche. Sinon, tu en pioches 2 de plus.' },
      { key: 'playAfterPenalty', label: 'Jouer après une pénalité', help: 'Tu pioches les cartes, puis tu joues au lieu de passer ton tour.' },
    ],
  },
  {
    title: 'Rythme',
    rules: [
      { key: 'jumpIn', label: 'Interception', help: 'Pose une carte strictement identique à celle de la pile, même hors de ton tour.' },
      { key: 'multiples', label: 'Poser les doublons', help: 'Pose plusieurs cartes du même chiffre pendant ton tour.' },
      { key: 'reverseReplay', label: 'Inversion rejoue à deux', help: 'À deux joueurs, une Inversion te fait rejouer.' },
    ],
  },
  {
    title: 'Pioche',
    rules: [
      { key: 'drawUntil', label: 'Piocher jusqu’à pouvoir jouer', help: 'Au lieu d’une seule carte.' },
      { key: 'playDrawn', label: 'Jouer la carte piochée', help: 'Si elle convient, tu peux la poser tout de suite.' },
      { key: 'forcePlay', label: 'Obligation de jouer', help: 'Interdit de piocher ou de passer si une carte convient.' },
    ],
  },
  {
    title: 'Échanges et surprises',
    rules: [
      { key: 'sevenSwap', label: 'Le 7 échange', help: 'Échange ta main avec le joueur de ton choix.' },
      { key: 'zeroRotate', label: 'Le 0 fait tourner', help: 'Chacun passe sa main au suivant, dans le sens du jeu.' },
      { key: 'shuffleCard', label: 'Carte Grand mélange', help: 'Une carte de plus : toutes les mains sont mélangées et redistribuées.' },
      { key: 'colorRoulette', label: 'Couleur au hasard', help: 'La couleur d’un joker est tirée au sort.' },
    ],
  },
  {
    title: 'Fin de manche',
    rules: [
      { key: 'callUno', label: 'Annoncer « Uno »', help: 'Un oubli peut être puni par les autres.' },
      { key: 'noSpecialFinish', label: 'Pas de fin sur une carte spéciale', help: 'La dernière carte doit être un chiffre.' },
    ],
  },
];

export const UNO_CHOICES: { key: UnoChoice; label: string; options: { value: number | string; label: string }[] }[] = [
  { key: 'handSize', label: 'Cartes au départ', options: [3, 5, 7, 10, 12].map((n) => ({ value: n, label: `${n}` })) },
  { key: 'unoPenalty', label: 'Oubli de « Uno »', options: [1, 2, 4].map((n) => ({ value: n, label: `+${n}` })) },
  {
    key: 'turnSeconds',
    label: 'Temps par tour',
    options: [{ value: 0, label: 'Libre' }, ...[7, 15, 30].map((n) => ({ value: n, label: `${n} s` }))],
  },
  {
    key: 'target',
    label: 'Fin de la partie',
    options: [{ value: 0, label: '1 manche' }, ...[200, 500].map((n) => ({ value: n, label: `${n} pts` }))],
  },
  {
    key: 'scoring',
    label: 'Points',
    options: [
      { value: 'winner', label: 'Au gagnant' },
      { value: 'loser', label: 'À chacun sa main' },
    ],
  },
];

/** Complète et nettoie des réglages reçus ou enregistrés : une valeur inconnue reprend la règle officielle. */
export function readUnoRules(raw: unknown): UnoRules {
  const given = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const rules: Record<string, unknown> = { ...OFFICIAL_UNO_RULES };
  for (const { key } of UNO_TOGGLES.flatMap((group) => group.rules)) {
    if (typeof given[key] === 'boolean') rules[key] = given[key];
  }
  for (const { key, options } of UNO_CHOICES) {
    if (options.some((o) => o.value === given[key])) rules[key] = given[key];
  }
  return rules as unknown as UnoRules;
}

export const sameUnoRules = (a: UnoRules, b: UnoRules) =>
  (Object.keys(OFFICIAL_UNO_RULES) as (keyof UnoRules)[]).every((key) => a[key] === b[key]);
