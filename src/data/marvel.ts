import type { CardSet, MarvelCard, MarvelEnemy, ZombieCard } from '../game/types';

export const MARVEL_ZOMBIES = 'marvelZombies';
export const HYDRA_RESURRECTION_ZOMBIE = 'hydraResurrectionZombie';
export const SENTINEL_STRIKE_ZOMBIE = 'sentinelStrikeZombie';
export const GALACTUS_ZOMBIE = 'galactusZombie';
export const TEAM_VS_TEAM_ZOMBIE = 'teamVsTeamZombie';

export const X_MEN_RESISTANCE = 'xmenResistance';
export const HYDRA_RESURRECTION_HERO = 'hydraResurrectionHero';
export const SENTINEL_STRIKE_HERO = 'sentinelStrikeHero';
export const GALACTUS_HERO = 'galactusHero';
export const TEAM_VS_TEAM_HERO = 'teamVsTeamHero';

const TEAM_VS_TEAM_SETS: ReadonlySet<string> = new Set([TEAM_VS_TEAM_ZOMBIE, TEAM_VS_TEAM_HERO]);
const REMOVED_IN_TEAM_VS_TEAM: ReadonlySet<ZombieCard['kind']> = new Set([
  'enemyHero',
  'marvelExtra',
  'bystanderCall',
  'marvelAction',
]);

const CORE_BOXES: ReadonlySet<string> = new Set([MARVEL_ZOMBIES, X_MEN_RESISTANCE]);

/**
 * Clash of the Sinister Six, Team vs Team (rulebook p.5): each team draws from its core box Spawn deck ("Use the Hero Mode
 * Zombie Hordes Spawn deck for the Zombie Team and the Zombie Mode S.H.I.E.L.D. Agents Spawn deck for the Living Team"),
 * without the 6 hero, 4 Extra Activation, 2 bystander and 4 action cards; no expansion card joins it.
 */
export const trimTeamVsTeam = (cards: readonly ZombieCard[], setIds: ReadonlySet<string>): ZombieCard[] =>
  [...TEAM_VS_TEAM_SETS].some((id) => setIds.has(id))
    ? cards.filter((card) => CORE_BOXES.has(card.setId) && !REMOVED_IN_TEAM_VS_TEAM.has(card.kind))
    : [...cards];

/** The two sides of Team vs Team: the Living Team plays the Zombie Mode deck, the Zombie Team the Hero Mode deck, each in its own universe's game. */
export const TEAM_VS_TEAM_SIDES = {
  marvelZombie: { set: TEAM_VS_TEAM_ZOMBIE, core: MARVEL_ZOMBIES, team: 'living', other: 'marvelHero' },
  marvelHero: { set: TEAM_VS_TEAM_HERO, core: X_MEN_RESISTANCE, team: 'zombie', other: 'marvelZombie' },
} as const;

type CardDraft = MarvelCard extends infer C ? (C extends MarvelCard ? Omit<C, 'id' | 'setId'> : never) : never;
type Role = 'line' | 'heavy' | 'fast';
type Counts = readonly [number, number, number, number];

/** The three spawn enemies of each mode, in the order of the printed cards: Troopers / Guards / Specialists (Zombie Mode), Walkers / Brutes / Runners (Hero Mode). */
const ENEMY_OF_ROLE: Record<'zombie' | 'hero', Record<Role, MarvelEnemy>> = {
  zombie: { line: 'trooper', heavy: 'guard', fast: 'specialist' },
  hero: { line: 'marvelWalker', heavy: 'marvelBrute', fast: 'marvelRunner' },
};

/**
 * Cards #001-#032 of both core boxes (Marvel Zombies, X-Men Resistance): the printed count grid is the same card for card (checked on the Tabletop Simulator
 * sheets of Marvel Zombies and of X-Men Resistance), only the enemy and the hero card differ. Counts are Blue, Yellow, Orange, Red;
 * 'R' marks a Rush card ("Spawn, then Activate."); 'H' is the Super Hero! / Zombie Hero! card.
 */
const SHARED_GRID: readonly (readonly [number, Role | 'H', Counts | null, 'R'?])[] = [
  [1, 'line', [2, 3, 8, 9]],
  [2, 'line', [2, 4, 5, 7]],
  [3, 'line', [3, 5, 7, 9]],
  [4, 'line', [4, 6, 8, 10]],
  [5, 'line', [2, 4, 6, 8], 'R'],
  [6, 'line', [4, 6, 8, 10], 'R'],
  [7, 'heavy', [1, 1, 4, 5]],
  [8, 'heavy', [2, 2, 3, 4]],
  [9, 'heavy', [1, 2, 3, 4], 'R'],
  [10, 'heavy', [1, 2, 3, 4], 'R'],
  [11, 'fast', [1, 2, 3, 4]],
  [12, 'fast', [1, 2, 3, 4]],
  [13, 'fast', [2, 3, 3, 4]],
  [14, 'H', null],
  [15, 'H', null],
  [16, 'H', null],
  [17, 'line', [2, 4, 6, 8]],
  [18, 'line', [4, 6, 8, 10]],
  [19, 'line', [6, 8, 10, 12]],
  [20, 'line', [3, 5, 7, 9], 'R'],
  [21, 'line', [4, 6, 8, 10], 'R'],
  [22, 'line', [6, 8, 10, 12], 'R'],
  [23, 'heavy', [2, 3, 4, 4]],
  [24, 'heavy', [2, 2, 3, 4], 'R'],
  [25, 'heavy', [2, 3, 4, 5], 'R'],
  [26, 'fast', [1, 2, 3, 4]],
  [27, 'fast', [2, 3, 4, 4]],
  [28, 'fast', [2, 3, 4, 5]],
  [29, 'fast', [3, 4, 5, 6]],
  [30, 'H', null],
  [31, 'H', null],
  [32, 'H', null],
];

const numbered = (setId: string, rows: readonly (readonly [number, CardDraft])[]): MarvelCard[] =>
  rows.map(([number, draft]) => ({ ...draft, id: `${setId}-${String(number).padStart(3, '0')}`, setId }) as MarvelCard);

const sharedRows = (mode: 'zombie' | 'hero'): [number, CardDraft][] =>
  SHARED_GRID.map(([number, role, counts, rush]): [number, CardDraft] => [
    number,
    role === 'H'
      ? { kind: 'enemyHero', hero: mode === 'zombie' ? 'superHero' : 'zombieHero' }
      : { kind: 'marvelSpawn', enemy: ENEMY_OF_ROLE[mode][role], counts: counts as Counts, ...(rush ? { rush: true as const } : {}) },
  ]);

const extraRows = (mode: 'zombie' | 'hero'): [number, CardDraft][] => {
  const { line, heavy, fast } = ENEMY_OF_ROLE[mode];
  return [
    [37, { kind: 'marvelExtra', enemy: line }],
    [38, { kind: 'marvelExtra', enemy: heavy }],
    [39, { kind: 'marvelExtra', enemy: fast }],
    [40, { kind: 'marvelExtra', enemy: mode === 'zombie' ? 'superHero' : 'zombieHero' }],
  ];
};

const ZOMBIE_MODE_ROWS: [number, CardDraft][] = [
  ...sharedRows('zombie'),
  [33, { kind: 'marvelAction', action: 'specialistAirdrop', enemy: 'specialist', counts: [1, 2, 3, 4] }],
  [34, { kind: 'marvelAction', action: 'specialistAirdrop', enemy: 'specialist', counts: [1, 2, 3, 4] }],
  [35, { kind: 'marvelAction', action: 'troopersOpenFire' }],
  [36, { kind: 'marvelAction', action: 'troopersOpenFire' }],
  ...extraRows('zombie'),
  [41, { kind: 'bystanderCall', call: 'escorted', enemy: 'guard', counts: [1, 2, 3, 4] }],
  [42, { kind: 'bystanderCall', call: 'escorted', enemy: 'guard', counts: [1, 2, 3, 4] }],
];

const HERO_MODE_ROWS: [number, CardDraft][] = [
  ...sharedRows('hero'),
  [33, { kind: 'marvelAction', action: 'multipleManMultiplication', enemy: 'marvelWalker', counts: [1, 1, 2, 2] }],
  [34, { kind: 'marvelAction', action: 'multipleManMultiplication', enemy: 'marvelWalker', counts: [1, 1, 2, 2] }],
  [35, { kind: 'marvelAction', action: 'overdrive', enemy: 'marvelBrute' }],
  [36, { kind: 'marvelAction', action: 'overdrive', enemy: 'marvelBrute' }],
  ...extraRows('hero'),
  [41, { kind: 'bystanderCall', call: 'hidden' }],
  [42, { kind: 'bystanderCall', call: 'hidden' }],
];

/** The Hydra Resurrection box is printed identically in both modes (checked on both sheets). */
const HYDRA_ROWS: [number, CardDraft][] = [
  [1, { kind: 'marvelSpawn', enemy: 'hydraSoldier', counts: [1, 2, 3, 4] }],
  [2, { kind: 'marvelSpawn', enemy: 'hydraSoldier', counts: [2, 3, 4, 5] }],
  [3, { kind: 'marvelSpawn', enemy: 'hydraSoldier', counts: [3, 4, 5, 6] }],
  [4, { kind: 'marvelSpawn', enemy: 'hydraSoldier', counts: [1, 2, 3, 4] }],
  [5, { kind: 'marvelSpawn', enemy: 'hydraSoldier', counts: [2, 3, 3, 4] }],
  [6, { kind: 'marvelSpawn', enemy: 'hydraSoldier', counts: [2, 2, 5, 5] }],
  [7, { kind: 'marvelExtra', enemy: 'hydraSoldier' }],
];

const SENTINEL_ROWS: [number, CardDraft][] = [[1, { kind: 'marvelSpawn', enemy: 'sentinel', counts: [1, 2, 3, 3] }]];

const easy = () => false;

const set = (id: string, core: boolean, cards: readonly MarvelCard[] = [], mode = false): CardSet => ({
  id,
  optional: true,
  ...(core ? { core: true as const } : {}),
  ...(mode ? { mode: true as const } : {}),
  isHard: easy,
  cards,
});

export const MARVEL_ZOMBIE_SETS: readonly CardSet[] = [
  set(MARVEL_ZOMBIES, true, numbered(MARVEL_ZOMBIES, ZOMBIE_MODE_ROWS)),
  set(HYDRA_RESURRECTION_ZOMBIE, false, numbered(HYDRA_RESURRECTION_ZOMBIE, HYDRA_ROWS)),
  set(SENTINEL_STRIKE_ZOMBIE, false, numbered(SENTINEL_STRIKE_ZOMBIE, SENTINEL_ROWS)),
  set(GALACTUS_ZOMBIE, false, [{ id: `${GALACTUS_ZOMBIE}-001`, setId: GALACTUS_ZOMBIE, kind: 'silverSurfer', side: 'living' }]),
  set(TEAM_VS_TEAM_ZOMBIE, false, [], true),
];

const ZOMBIE_MODE_SET_IDS: ReadonlySet<string> = new Set(MARVEL_ZOMBIE_SETS.map((set) => set.id));

export type MarvelMode = 'zombie' | 'hero';
/** Which of the two games a card belongs to: the same Hydra or Sentinel card is printed once per mode. */
export const marvelModeOf = (card: MarvelCard): MarvelMode => (ZOMBIE_MODE_SET_IDS.has(card.setId) ? 'zombie' : 'hero');

export const MARVEL_HERO_SETS: readonly CardSet[] = [
  set(X_MEN_RESISTANCE, true, numbered(X_MEN_RESISTANCE, HERO_MODE_ROWS)),
  set(HYDRA_RESURRECTION_HERO, false, numbered(HYDRA_RESURRECTION_HERO, HYDRA_ROWS)),
  set(SENTINEL_STRIKE_HERO, false, numbered(SENTINEL_STRIKE_HERO, SENTINEL_ROWS)),
  set(GALACTUS_HERO, false, [{ id: `${GALACTUS_HERO}-001`, setId: GALACTUS_HERO, kind: 'silverSurfer', side: 'zombie' }]),
  set(TEAM_VS_TEAM_HERO, false, [], true),
];
