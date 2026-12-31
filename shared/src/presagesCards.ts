import type { PresagesCard, PresagesColor, PresagesEffect, PresagesTiming } from './types/games/presages';

export const PRESAGES_ROUNDS_TO_WIN = 2;
export const PRESAGES_LAW_VALUE = 15;
export const FIRST_ABSOLUTE = 30;
export const PRESAGES_MAX_VALUE = 35;

const card = (
  value: number,
  name: string,
  color: PresagesColor | PresagesColor[],
  timing: PresagesTiming,
  effect: PresagesEffect,
  text: string,
): PresagesCard => ({ value, name, colors: [color].flat(), timing, effect, text });

/**
 * D'après la règle officielle, qui montre 24 cartes sur 35. Les onze autres sont déduites de l'aide de jeu,
 * à vérifier sur la boîte : 1, 2, 3, 6, 10, 16, 19, 20, 25, 27, et l'effet de 17.
 */
export const PRESAGES_CARDS: PresagesCard[] = [
  card(1, 'La Vie', 'green', 'end', { kind: 'DISCARD_HIGHEST', color: 'green' }, 'Défausse la carte verte la plus forte.'),
  card(2, 'Le Repos', 'green', 'end', { kind: 'LEAVES_IF_HIGHEST_OF_COLOR' }, 'Se défausse si c’est la carte verte la plus forte.'),
  card(3, 'Le Courage', 'green', 'end', { kind: 'LEAVES_WITH_ABSOLUTE' }, 'Se défausse s’il y a un Absolu en jeu.'),
  card(4, 'Le Calme', 'green', 'end', { kind: 'LEAVES_WITH', color: 'red' }, 'Se défausse s’il y a une carte rouge en jeu.'),
  card(5, 'Le Festin', 'green', 'end', { kind: 'LEAVES_WITH', color: 'blue' }, 'Se défausse s’il y a une carte bleue en jeu.'),
  card(6, 'Le Doute', 'green', 'end', { kind: 'LEAVES_WITH', color: 'yellow' }, 'Se défausse s’il y a une carte jaune en jeu.'),
  card(7, 'Le Printemps', 'green', 'end', { kind: 'LEAVES_IF_ALONE' }, 'Se défausse si c’est la seule carte verte en jeu.'),
  card(8, 'La Mort', 'green', 'end', { kind: 'DISCARD_LOWEST', color: 'green' }, 'Défausse la carte verte la plus faible.'),
  card(9, 'Le Mensonge', 'yellow', 'end', { kind: 'DISCARD_HIGHEST', color: 'yellow' }, 'Défausse la carte jaune la plus forte.'),
  card(10, 'La Justice', 'yellow', 'end', { kind: 'DISCARD_LOWEST' }, 'Défausse la carte la plus faible en jeu.'),
  card(11, 'L’Été', 'yellow', 'end', { kind: 'LEAVES_IF_ALONE' }, 'Se défausse si c’est la seule carte jaune en jeu.'),
  card(12, 'Le Miroir', 'yellow', 'end', { kind: 'LOWEST_WINS' }, 'La carte la plus faible remporte le tour.'),
  card(13, 'La Chance', 'yellow', 'end', { kind: 'EXTRA_DISCARD' }, 'Si elle est défaussée, défausse aussi une carte de ta main.'),
  card(14, 'La Peur', 'yellow', 'end', { kind: 'STAYS' }, 'Ne peut jamais être défaussée, sauf si elle remporte le tour.'),
  card(15, 'La Loi', 'yellow', 'instant', { kind: 'LAW' }, 'Tout le monde doit, si possible, jouer plus fort ou plus faible que 15, à ton choix.'),
  card(16, 'La Vérité', 'yellow', 'end', { kind: 'DISCARD_LOWEST', color: 'yellow' }, 'Défausse la carte jaune la plus faible.'),
  card(17, 'La Malice', ['green', 'yellow', 'red', 'blue'], 'end', { kind: 'LEAVES_IF_LOWEST' }, 'Se défausse si c’est la carte la plus faible en jeu.'),
  card(18, 'Le Jour', 'red', 'end', { kind: 'DISCARD_HIGHEST', color: 'red' }, 'Défausse la carte rouge la plus forte.'),
  card(19, 'La Vengeance', 'red', 'end', { kind: 'LEAVES_WITH', color: 'green' }, 'Se défausse s’il y a une carte verte en jeu.'),
  card(20, 'Le Destin', 'red', 'end', { kind: 'LEFT_STARTS' }, 'Le joueur à ta gauche commence le prochain tour.'),
  card(21, 'Le Rêve', 'red', 'instant', { kind: 'PASS_ON' }, 'Tu peux la poser devant un joueur qui n’a pas joué : il doit alors jouer une carte devant toi.'),
  card(22, 'La Jalousie', 'red', 'instant', { kind: 'SWAP_PLACES' }, 'Échange cette carte avec une autre carte déjà en jeu.'),
  card(23, 'L’Automne', 'red', 'end', { kind: 'LEAVES_IF_ALONE' }, 'Se défausse si c’est la seule carte rouge en jeu.'),
  card(24, 'Le Secret', 'red', 'instant', { kind: 'SHOW' }, 'Un joueur te montre une carte, ou tu lui en montres une.'),
  card(25, 'La Nuit', 'red', 'end', { kind: 'DISCARD_LOWEST', color: 'red' }, 'Défausse la carte rouge la plus faible.'),
  card(26, 'La Tristesse', 'blue', 'end', { kind: 'HIGHEST_CANNOT_WIN' }, 'La carte la plus forte ne peut pas remporter le tour.'),
  card(27, 'L’Hiver', 'blue', 'end', { kind: 'DISCARD_ALL', color: 'yellow' }, 'Défausse toutes les cartes jaunes en jeu.'),
  card(28, 'La Colère', 'blue', 'instant', { kind: 'TAKE_BACK' }, 'Un joueur reprend sa carte en main et doit en jouer une autre.'),
  card(29, 'La Trahison', 'blue', 'instant', { kind: 'TRADE_WITH_PLAYED' }, 'Échange une carte de ta main avec une carte déjà en jeu.'),
  ...Array.from({ length: PRESAGES_MAX_VALUE - FIRST_ABSOLUTE + 1 }, (_, i) =>
    card(FIRST_ABSOLUTE + i, 'L’Absolu', 'blue', 'instant', { kind: 'TRADE_HANDS' }, 'Échange une carte de ta main avec le joueur de ton choix.'),
  ),
];

export const presagesCard = (value: number): PresagesCard => PRESAGES_CARDS[value - 1];
export const isAbsolute = (value: number): boolean => value >= FIRST_ABSOLUTE;

export type TrickOutcome = { winner: number; discarded: number[] };

/** Résout la fin d'un tour. Les effets s'appliquent tous en même temps, sur les cartes telles qu'elles sont posées. */
export function resolveTrick(values: number[]): TrickOutcome {
  const cards = values.map(presagesCard).sort((a, b) => a.value - b.value);
  const ofColor = (color: PresagesColor) => cards.filter((c) => c.colors.includes(color));
  const has = (kind: PresagesEffect['kind']) => cards.some((c) => c.effect.kind === kind);

  const ranked = has('LOWEST_WINS') ? cards : [...cards].reverse();
  const highest = cards[cards.length - 1];
  const winner = has('HIGHEST_CANNOT_WIN') && cards.length > 1 ? ranked.find((c) => c !== highest)! : ranked[0];

  const targets = (me: PresagesCard): PresagesCard[] => {
    const { effect, colors } = me;
    const mineIf = (condition: boolean) => (condition ? [me] : []);
    switch (effect.kind) {
      case 'DISCARD_HIGHEST':
        return ofColor(effect.color).slice(-1);
      case 'DISCARD_LOWEST':
        return (effect.color ? ofColor(effect.color) : cards).slice(0, 1);
      case 'DISCARD_ALL':
        return ofColor(effect.color);
      case 'LEAVES_WITH':
        return mineIf(ofColor(effect.color).length > 0);
      case 'LEAVES_WITH_ABSOLUTE':
        return mineIf(cards.some((c) => isAbsolute(c.value)));
      case 'LEAVES_IF_ALONE':
        return mineIf(ofColor(colors[0]).length === 1);
      case 'LEAVES_IF_LOWEST':
        return mineIf(cards[0] === me);
      case 'LEAVES_IF_HIGHEST_OF_COLOR':
        return mineIf(ofColor(colors[0]).at(-1) === me);
      default:
        return [];
    }
  };
  const hit = new Set(cards.flatMap(targets));
  const discarded = cards.filter((c) => c === winner || (hit.has(c) && c.effect.kind !== 'STAYS')).map((c) => c.value);
  return { winner: winner.value, discarded };
}
