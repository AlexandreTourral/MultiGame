import type { Card, PublicGameState } from '@district-noir/shared';

/** Largeur de référence d'une carte : chaque carte est dessinée à cette taille puis mise à l'échelle. */
export const CARD_W = 140;
export const CARD_H = 210;
/** Nombre de cartes prenables en bout de ligne. */
export const TAKE_COUNT = 5;
const DEAL_STEP_MS = 90;
const HARVEST_STEP_MS = 70;
/** Cartes données aux deux mains avant celles de la ligne. */
const DEALT_TO_HANDS = 10;
/** Durées reprises par les animations de .flying et .flying__flip. */
const FLY_MS = 520;
const FLIP_MS = 420;
/** Une carte jouée par l'adversaire se retourne en plein vol. */
const PLAY_FLIP_MS = 80;

/** Moment où toutes les cartes distribuées sont posées : elles se retournent alors ensemble. */
function dealFlipDelay(dealtLineCount: number): number {
  return (DEALT_TO_HANDS + dealtLineCount - 1) * DEAL_STEP_MS + FLY_MS;
}

/** Durée totale d'une distribution, retournement compris. */
export function dealDuration(dealtLineCount: number): number {
  return dealFlipDelay(dealtLineCount) + FLIP_MS;
}

export type Rect = { x: number; y: number; w: number; h: number };
export type Slots = Record<string, Rect>;

export type PlacedCard = {
  key: string;
  card: Card | null;
  zone: 'line' | 'hand' | 'opponent' | 'harvest';
  transform: string;
  from: string;
  z: number;
  delay: number;
  flipDelay: number;
  shaded?: boolean;
};

const EMPTY: Rect = { x: 0, y: 0, w: 0, h: 0 };

function at(cx: number, cy: number, width: number, rotate = 0): string {
  return `translate(${(cx - CARD_W / 2).toFixed(1)}px, ${(cy - CARD_H / 2).toFixed(1)}px) rotate(${rotate}deg) scale(${(width / CARD_W).toFixed(3)})`;
}

function harvestColumn(card: Card): string {
  if (card.type === 'SOUTIEN') return card.soutienType!;
  return card.type === 'VILLE' ? 'VILLE' : 'BONUS';
}

type LayoutInput = {
  state: PublicGameState;
  slots: Slots;
  playerId: string;
  selectedId: string | null;
  /** Cartes de la ligne distribuées avec cette manche, et non jouées par l'adversaire. */
  dealtLineIds: ReadonlySet<string>;
};

/** Position de toutes les cartes visibles. L'ordre du résultat est stable pour ne pas couper les transitions. */
export function layoutCards({ state, slots, playerId, selectedId, dealtLineIds }: LayoutInput): PlacedCard[] {
  const slot = (name: string) => slots[name] ?? EMPTY;
  const centerY = (r: Rect) => r.y + r.h / 2;
  const deck = slot('deck');
  const fromDeck = at(deck.x + deck.w / 2, centerY(deck), Math.max(deck.w, 1));
  const dealFlip = dealFlipDelay(dealtLineIds.size);
  const placed: PlacedCard[] = [];

  // Main adverse, face cachée
  const opponent = state.players.find((p) => p.id !== playerId);
  const opp = slot('opponent');
  const oppW = opp.h / 1.5;
  const oppCount = opponent?.handCount ?? 0;
  for (let i = 0; i < oppCount; i++) {
    placed.push({
      key: `opponent-${state.round}-${i}`,
      card: null,
      zone: 'opponent',
      transform: at(opp.x + opp.w - oppW / 2 - (oppCount - 1 - i) * oppW * 0.72, centerY(opp), oppW),
      from: fromDeck,
      z: 5 + i,
      delay: (i * 2 + 1) * DEAL_STEP_MS,
      flipDelay: 0,
    });
  }
  const fromOpponent = at(opp.x + opp.w - oppW, centerY(opp), oppW);

  // Ligne : les 5 dernières dans la lumière, le reste dans l'ombre
  const line = state.line;
  const litCount = Math.min(TAKE_COUNT, line.length);
  const shadedCount = line.length - litCount;
  const light = slot('light');
  const gap = light.w * 0.012;
  const lightW = Math.min(light.h / 1.5, (light.w - gap * (TAKE_COUNT - 1)) / TAKE_COUNT);
  const shadow = slot('shadow');
  const shadowW = shadow.h / 1.5;
  const shadowStep = Math.min(shadowW + 4, (shadow.w - shadowW) / Math.max(1, shadedCount - 1));
  line.forEach((card, i) => {
    const lit = i >= shadedCount;
    const offset = i - shadedCount - (litCount - 1) / 2;
    const dealt = dealtLineIds.has(card.id);
    placed.push({
      key: card.id,
      card,
      zone: 'line',
      transform: lit
        ? at(light.x + light.w / 2 + offset * (lightW + gap), centerY(light), lightW)
        : at(shadow.x + shadowW / 2 + i * shadowStep, centerY(shadow), shadowW),
      from: dealt ? fromDeck : fromOpponent,
      z: lit ? 20 + i : 2 + i,
      delay: dealt ? (DEALT_TO_HANDS + i) * DEAL_STEP_MS : 0,
      flipDelay: dealt ? dealFlip : PLAY_FLIP_MS,
      shaded: !lit,
    });
  });

  // Ma main, en éventail
  const hand = slot('hand');
  const handW = Math.min(hand.h / 1.78, hand.w / 3.96, 132);
  state.myHand.forEach((card, i) => {
    const offset = i - (state.myHand.length - 1) / 2;
    const selected = card.id === selectedId;
    const y = centerY(hand) + handW * (selected ? -0.13 : 0.1 + offset * offset * 0.03);
    placed.push({
      key: card.id,
      card,
      zone: 'hand',
      transform: at(hand.x + hand.w / 2 + offset * handW * 0.74, y, handW * (selected ? 1.05 : 1), selected ? 0 : offset * 3),
      from: fromDeck,
      z: selected ? 60 : 40 + i,
      delay: i * 2 * DEAL_STEP_MS,
      flipDelay: dealFlip,
    });
  });

  // Cartes récoltées : elles plongent dans leur colonne puis disparaissent
  for (const player of state.players) {
    const side = player.id === playerId ? 'mine' : 'theirs';
    player.collected.forEach((card, i) => {
      const cell = slot(`${side}-${harvestColumn(card)}`);
      const transform = at(cell.x + cell.w / 2, centerY(cell), 22);
      placed.push({ key: card.id, card, zone: 'harvest', transform, from: transform, z: 70, delay: (i % TAKE_COUNT) * HARVEST_STEP_MS, flipDelay: 0 });
    });
  }

  return placed.sort((a, b) => a.key.localeCompare(b.key));
}
