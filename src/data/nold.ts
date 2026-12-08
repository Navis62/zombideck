import type { CardSet, NoldCard, NoldGhoul, SpawnCounts } from '../game/types';

export const NIGHT_OF_THE_LIVING_DEAD = 'nold';

// Night of the Living Dead: A Zombicide Game, the 46 Ghoul cards of the core box, read on the printed cards (Tabletop
// Simulator scans, rulebook p.24-25 for the card layouts). Rulebook p.32 "Tuning the difficulty": #1-#21 are the easier
// part, #22-#42 the harder part, #43-#46 the Barricade and Door Opening cards, added or removed at will.
const ids = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${NIGHT_OF_THE_LIVING_DEAD}-${String(from + i).padStart(3, '0')}`);

const spawn = (from: number, to: number, zombie: NoldGhoul, counts: SpawnCounts): NoldCard[] =>
  ids(from, to).map((id) => ({ id, setId: NIGHT_OF_THE_LIVING_DEAD, kind: 'noldSpawn', zombie, counts }));

const relative = (from: number, to: number): NoldCard[] =>
  ids(from, to).map((id) => ({ id, setId: NIGHT_OF_THE_LIVING_DEAD, kind: 'noldRelative' }));

const barricade = (number: number, zombie: NoldGhoul): NoldCard => ({
  id: ids(number, number)[0],
  setId: NIGHT_OF_THE_LIVING_DEAD,
  kind: 'noldBarricade',
  zombie,
});

const NOLD_CARDS: NoldCard[] = [
  ...spawn(1, 6, 'noldWalker', [1, 3, 5, 7]),
  ...spawn(7, 11, 'noldBreaker', [1, 1, 5, 7]),
  ...spawn(12, 15, 'noldFatty', [1, 1, 5, 7]),
  ...relative(16, 21),
  ...spawn(22, 27, 'noldWalker', [3, 5, 7, 9]),
  ...spawn(28, 32, 'noldBreaker', [1, 1, 5, 7]),
  ...spawn(33, 36, 'noldFatty', [3, 3, 5, 7]),
  ...relative(37, 42),
  barricade(43, 'noldWalker'),
  barricade(44, 'noldWalker'),
  barricade(45, 'noldFatty'),
  barricade(46, 'noldBreaker'),
];

/** The printed number of a card, from its id. */
export const noldNumber = (card: NoldCard): number => Number(card.id.slice(-3));

/** #22 to #42 form the harder part (the Barricade cards are an option of their own, see `cardPart`). */
const isHard = (card: { id: string }) => {
  const number = Number(card.id.slice(-3));
  return number >= 22 && number <= 42;
};

export const NOLD_SETS: readonly CardSet[] = [
  { id: NIGHT_OF_THE_LIVING_DEAD, optional: true, core: true, isHard, cards: NOLD_CARDS },
];
