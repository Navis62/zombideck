import type { AotdCards } from '../game/aotd';
import type { AotdCard, AotdZombie, CardSet, SpawnCounts, ZeusOrder } from '../game/types';

export const ARMY_OF_THE_DEAD = 'aotd';

// Army of the Dead: A Zombicide Game, the 18 Zombie cards of the box, #001 to #018, read on the printed cards (unboxing
// videos, rulebook p.15, 22 and 23 for #001, #002, #005 and #015). Counts go Blue, Yellow, Orange, Red; the cards print
// Red on top. The rulebook sorts nothing into easier and harder parts.
const ids = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${ARMY_OF_THE_DEAD}-${String(from + i).padStart(3, '0')}`);

const spawn = (from: number, to: number, zombie: AotdZombie, counts: SpawnCounts): AotdCard[] =>
  ids(from, to).map((id) => ({ id, setId: ARMY_OF_THE_DEAD, kind: 'aotdSpawn', zombie, counts }));

const AOTD_CARDS: AotdCard[] = [
  ...spawn(1, 2, 'aotdShambler', [2, 2, 4, 4]),
  ...spawn(3, 4, 'aotdShambler', [4, 4, 6, 6]),
  ...spawn(5, 8, 'aotdShambler', [2, 4, 6, 8]),
  ...spawn(9, 10, 'aotdShambler', [3, 3, 5, 6]),
  ...spawn(11, 12, 'aotdAlpha', [3, 3, 5, 6]),
  ...spawn(13, 14, 'aotdAlpha', [2, 3, 4, 6]),
  ...spawn(15, 16, 'aotdAlpha', [3, 5, 6, 6]),
  { id: ids(17, 17)[0], setId: ARMY_OF_THE_DEAD, kind: 'aotdAbomination', zombie: 'valentine', counts: [0, 1, 1, 1] },
  { id: ids(18, 18)[0], setId: ARMY_OF_THE_DEAD, kind: 'aotdAbomination', zombie: 'queen', counts: [0, 0, 1, 1] },
];

/** The printed number of a Zombie card, from its id. */
export const aotdNumber = (card: { id: string }): number => Number(card.id.slice(-3));

export const AOTD_SETS: readonly CardSet[] = [
  { id: ARMY_OF_THE_DEAD, optional: true, core: true, isHard: () => false, cards: AOTD_CARDS },
];

const ZEUS_ORDERS_SET = 'aotdZeus';

const order = (number: number, zombie: AotdZombie, count: number, zeusOrder: ZeusOrder): AotdCard => ({
  id: `${ZEUS_ORDERS_SET}-${String(number).padStart(3, '0')}`,
  setId: ZEUS_ORDERS_SET,
  kind: 'zeusOrder',
  zombie,
  count,
  order: zeusOrder,
});

/**
 * The 10 Zeus Orders cards, a deck of their own for the Zeus Spawn Zone (rulebook p.23). They print no number: the ids
 * follow this list, which must keep its order.
 */
export const ZEUS_ORDERS: readonly AotdCard[] = [
  order(1, 'aotdShambler', 4, { kind: 'activate', times: 2 }),
  order(2, 'aotdShambler', 4, { kind: 'activate', times: 2 }),
  order(3, 'aotdShambler', 2, { kind: 'activate', times: 3 }),
  order(4, 'aotdShambler', 2, { kind: 'activate', times: 3 }),
  order(5, 'aotdAlpha', 2, { kind: 'activate', times: 1 }),
  order(6, 'aotdAlpha', 2, { kind: 'activate', times: 1 }),
  order(7, 'aotdAlpha', 1, { kind: 'besideNoise' }),
  order(8, 'aotdAlpha', 2, { kind: 'besideNoise' }),
  order(9, 'aotdAlpha', 2, { kind: 'atSleepers' }),
  order(10, 'aotdAlpha', 4, { kind: 'none' }),
];

const ZEUS_IDS: ReadonlySet<string> = new Set(ZEUS_ORDERS.map((card) => card.id));
const ABOMINATION_CARDS: ReadonlyMap<string, AotdCard> = new Map(
  AOTD_CARDS.filter((card) => card.kind === 'aotdAbomination').map((card) => [card.id, card]),
);

/** What the Army of the Dead rules (`src/game/aotd.ts`) need to know of the cards. */
export const AOTD_RULES: AotdCards = {
  abomination: (cardId) => {
    const card = ABOMINATION_CARDS.get(cardId);
    return card?.kind === 'aotdAbomination' ? card.counts : undefined;
  },
  isZeusOrder: (cardId) => ZEUS_IDS.has(cardId),
  // Killing the Queen sends Zeus himself to the board in place of the Zeus Spawn token (rulebook p.17).
  bringsZeus: (cardId) => ABOMINATION_CARDS.get(cardId)?.zombie === 'queen',
  zeusOrders: ZEUS_ORDERS.map((card) => card.id),
};
