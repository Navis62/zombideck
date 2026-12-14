import type { ArtSubject } from '../components/zombie-art';
import {
  type BossPowers,
  type BossTrigger,
  type CardEffect,
  DANGER_LEVELS,
  type Deck,
  noPowers,
  powersOf,
  type Tailor,
} from '../game/engine.ts';
import type { BossRule, CardSet, ClassicZombie, DangerLevel, UniverseId, ZombieCard } from '../game/types';
import type { TranslationKey } from '../i18n/fr.ts';
import { CLASSIC_SEASON_1, CLASSIC_SETS, type ClassicMix, mixClassicDeck } from './classic.ts';
import { CARD_SETS } from './decks.ts';
import { AOTD_SETS, ARMY_OF_THE_DEAD, ZEUS_ORDERS } from './aotd.ts';
import { ABOMINATIONS, FANTASY_SETS } from './fantasy.ts';
import { INVADER_SETS } from './invader.ts';
import { MARVEL_HERO_SETS, MARVEL_ZOMBIE_SETS, MARVEL_ZOMBIES, X_MEN_RESISTANCE, trimTeamVsTeam } from './marvel.ts';
import { NIGHT_OF_THE_LIVING_DEAD, NOLD_SETS } from './nold.ts';
import { mergeWesternIronMaidenPacks, WESTERN_SETS } from './western.ts';
import {
  ABOMINATION_BOSSES,
  BIG_BOSSES,
  type Boss,
  BOSS_RULES,
  CORE_NECROMANCERS,
  DIVINE_BEASTS,
  FANTASY_BOSS_COPIES,
  FANTASY_BOSS_IDS,
  LORD_OF_SKULLS_ESCORT,
  MODERN_ABOMINATIONS,
  MODERN_BOSS_COPIES,
  MODERN_BOSS_IDS,
  NECROMANCER_BOSSES,
  SET_ABOMINATIONS,
  tailorFantasyDeck,
  tailorModernDeck,
  tailorWesternDeck,
  type Threat,
  WESTERN_ABOMINATIONS,
  WESTERN_BOSS_COPIES,
  WESTERN_BOSS_IDS,
  WESTERN_BOSS_RULES,
} from './threat.ts';

export type Universe = {
  id: UniverseId;
  sets: readonly CardSet[];
  optionalSets: readonly CardSet[];
  /** Core boxes replace each other (Modern) instead of combining (Fantasy). */
  exclusiveCores: boolean;
  defaultExpansions: readonly string[];
  /** The core rulebook sorts cards into easier and harder parts. */
  deckParts: boolean;
  tagline: TranslationKey;
  heroes: readonly ArtSubject[];
  /** Boss decks of the era (see `threat.ts`); `null` where it has none. */
  bosses: BossDecks | null;
  /** Abominations printed on spawn cards of the deck (Invader, Classic): each one switched off takes its cards out of a new deck. */
  deckAbominations?: readonly Boss<string>[];
  /** Takes cards out of a new deck according to the sets switched on (Team vs Team). */
  trim?: (cards: readonly ZombieCard[], setIds: ReadonlySet<string>) => ZombieCard[];
};

export type BossDecks = {
  abominations: readonly Boss[];
  necromancers: readonly Boss[];
  ids: ReadonlySet<string>;
  /** Most cards of a boss a save may hold, where known. */
  copies: ReadonlyMap<string, number>;
  rules: readonly BossRule[];
  tailor: (cards: readonly ZombieCard[], threat: Threat, setIds: ReadonlySet<string>) => Deck;
  bossPowers: BossPowers;
  /** Players may also draw Abominations by hand. */
  manualDraw: boolean;
};

/** `mix`: the Season 1 combination of a Classic deck (see `mixClassicDeck`). */
export function tailorDeck(universe: UniverseId, threat: Threat, setIds: readonly string[], mix: ClassicMix = 'full'): Tailor {
  const { bosses, trim } = UNIVERSES[universe];
  const ids = new Set(setIds);
  const off = new Set(threat.off);
  const kept = (cards: ZombieCard[]) => cards.filter((card) => !spawnedAbominations(card).some((zombie) => off.has(zombie)));
  const mixed = (cards: ZombieCard[]) => (universe === 'classic' ? mixClassicDeck(cards, mix) : cards);
  const trimmed = (cards: ZombieCard[]) => kept(mixed(trim ? trim(cards, ids) : cards));
  return bosses ? (cards) => bosses.tailor(trimmed(cards), threat, ids) : (cards) => ({ cards: trimmed(cards) });
}

/** Abominations a 1st edition card spawns by count, like its zombies. */
const CLASSIC_ABOMINATIONS: ReadonlySet<ClassicZombie> = new Set([
  'abomination',
  'toxicAbomination',
  'berserkerAbomination',
  'skinnerAbomination',
  'zuul',
  'vinzClortho',
  'gozer',
  'stayPuft',
]);

/** The Abominations a spawn card prints: an Invader Abomination card, or the Classic levels that spawn one. */
function spawnedAbominations(card: ZombieCard): string[] {
  if (card.kind === 'xenoAbomination') return [card.zombie];
  if (card.kind === 'classicSpawn') return card.levels.flatMap((level) => (level && CLASSIC_ABOMINATIONS.has(level.zombie) ? [level.zombie] : []));
  return [];
}

/** The Abominations printed on the spawn cards of `sets`, once each, in print order. */
function printedAbominations(sets: readonly CardSet[]): Boss<string>[] {
  const seen = new Set<string>();
  return sets.flatMap((set) =>
    set.cards.flatMap((card) =>
      spawnedAbominations(card).flatMap((zombie) => {
        if (seen.has(zombie)) return [];
        seen.add(zombie);
        return [{ zombie, setId: set.id }];
      }),
    ),
  );
}

export const UNIVERSES: Readonly<Record<UniverseId, Universe>> = {
  modern: {
    id: 'modern',
    sets: CARD_SETS,
    optionalSets: CARD_SETS.filter((set) => set.optional || set.core),
    exclusiveCores: true,
    defaultExpansions: ['core2e'],
    deckParts: true,
    tagline: 'menu.tagline',
    heroes: ['walkerSign', 'runnerKneePads', 'fattySecurity'],
    bosses: {
      abominations: MODERN_ABOMINATIONS,
      necromancers: [],
      ids: MODERN_BOSS_IDS,
      copies: MODERN_BOSS_COPIES,
      rules: BOSS_RULES,
      tailor: tailorModernDeck,
      bossPowers: powersOf(MODERN_ABOMINATIONS),
      manualDraw: true,
    },
  },
  fantasy: {
    id: 'fantasy',
    sets: FANTASY_SETS,
    optionalSets: FANTASY_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: ['blackPlague'],
    deckParts: false,
    tagline: 'menu.taglineFantasy',
    heroes: ['fantasyRunner', 'orcFatty', 'necromancer'],
    bosses: {
      abominations: [...SET_ABOMINATIONS, ...ABOMINATION_BOSSES, ...BIG_BOSSES],
      necromancers: [...CORE_NECROMANCERS, ...NECROMANCER_BOSSES],
      ids: FANTASY_BOSS_IDS,
      copies: FANTASY_BOSS_COPIES,
      rules: BOSS_RULES,
      tailor: tailorFantasyDeck,
      bossPowers: powersOf([...ABOMINATION_BOSSES, ...DIVINE_BEASTS, ...LORD_OF_SKULLS_ESCORT, ...NECROMANCER_BOSSES]),
      manualDraw: true,
    },
  },
  invader: {
    id: 'invader',
    sets: INVADER_SETS,
    optionalSets: INVADER_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: ['invader'],
    deckParts: true,
    tagline: 'menu.taglineInvader',
    heroes: ['hunter', 'tank', 'worker'],
    bosses: null,
    deckAbominations: printedAbominations(INVADER_SETS),
  },
  western: {
    id: 'western',
    sets: WESTERN_SETS,
    optionalSets: WESTERN_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: ['undeadOrAlive'],
    deckParts: false,
    tagline: 'menu.taglineWestern',
    heroes: ['westernRunner', 'westernBrute', 'westernWalker'],
    bosses: {
      abominations: WESTERN_ABOMINATIONS,
      necromancers: [],
      ids: WESTERN_BOSS_IDS,
      copies: WESTERN_BOSS_COPIES,
      rules: WESTERN_BOSS_RULES,
      tailor: tailorWesternDeck,
      bossPowers: noPowers,
      manualDraw: true,
    },
  },
  marvelZombie: {
    id: 'marvelZombie',
    sets: MARVEL_ZOMBIE_SETS,
    optionalSets: MARVEL_ZOMBIE_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: [MARVEL_ZOMBIES],
    deckParts: false,
    tagline: 'menu.taglineMarvelZombie',
    heroes: ['specialist', 'guard', 'trooper'],
    bosses: null,
    trim: trimTeamVsTeam,
  },
  marvelHero: {
    id: 'marvelHero',
    sets: MARVEL_HERO_SETS,
    optionalSets: MARVEL_HERO_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: [X_MEN_RESISTANCE],
    deckParts: false,
    tagline: 'menu.taglineMarvelHero',
    heroes: ['marvelRunner', 'marvelBrute', 'marvelWalker'],
    bosses: null,
    trim: trimTeamVsTeam,
  },
  classic: {
    id: 'classic',
    sets: CLASSIC_SETS,
    optionalSets: CLASSIC_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: [CLASSIC_SEASON_1],
    deckParts: false,
    tagline: 'menu.taglineClassic',
    heroes: ['classicFatty', 'classicRunner', 'classicWalker'],
    bosses: null,
    deckAbominations: printedAbominations(CLASSIC_SETS),
  },
  nold: {
    id: 'nold',
    sets: NOLD_SETS,
    optionalSets: NOLD_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: [NIGHT_OF_THE_LIVING_DEAD],
    deckParts: true,
    tagline: 'menu.taglineNold',
    heroes: ['noldFatty', 'noldBreaker', 'noldWalker'],
    bosses: null,
  },
  aotd: {
    id: 'aotd',
    sets: AOTD_SETS,
    optionalSets: AOTD_SETS.filter((set) => set.optional),
    exclusiveCores: false,
    defaultExpansions: [ARMY_OF_THE_DEAD],
    deckParts: false,
    tagline: 'menu.taglineAotd',
    heroes: ['aotdAlpha', 'queen', 'aotdShambler'],
    bosses: null,
  },
};

export type UpcomingUniverse = never;
export const UPCOMING_UNIVERSES: readonly UpcomingUniverse[] = [];

export const CARDS_BY_ID: ReadonlyMap<string, ZombieCard> = new Map(
  [
    ...Object.values(UNIVERSES).flatMap((universe) => universe.sets.flatMap((set) => set.cards.map((card) => [card.id, card] as const))),
    // The Zeus Orders deck of Army of the Dead is no set: it is never switched off and never mixed with the Zombie deck.
    ...ZEUS_ORDERS.map((card) => [card.id, card] as const),
  ],
);

const idsOf = (universe: Universe): ReadonlySet<string> => new Set(universe.sets.flatMap((set) => set.cards.map((card) => card.id)));
const CARD_IDS: Readonly<Record<UniverseId, ReadonlySet<string>>> = {
  modern: idsOf(UNIVERSES.modern),
  fantasy: idsOf(UNIVERSES.fantasy),
  invader: idsOf(UNIVERSES.invader),
  western: idsOf(UNIVERSES.western),
  marvelZombie: idsOf(UNIVERSES.marvelZombie),
  marvelHero: idsOf(UNIVERSES.marvelHero),
  classic: idsOf(UNIVERSES.classic),
  nold: idsOf(UNIVERSES.nold),
  aotd: new Set([...idsOf(UNIVERSES.aotd), ...ZEUS_ORDERS.map((card) => card.id)]),
};
export const cardIdsOf = (universe: UniverseId): ReadonlySet<string> => CARD_IDS[universe];
export const bossIdsOf = (universe: UniverseId): ReadonlySet<string> => UNIVERSES[universe].bosses?.ids ?? new Set();
export const bossCopiesOf = (universe: UniverseId): ReadonlyMap<string, number> => UNIVERSES[universe].bosses?.copies ?? new Map();

/** What a card does to the Spawn step: SPAM draws again, Double Spawn doubles the next zone, Enter the Horde ends it. */
export const cardEffect: CardEffect = (cardId) => {
  const card = CARDS_BY_ID.get(cardId);
  switch (card?.kind) {
    case 'spam':
      return 'drawAgain';
    case 'bystanderCall':
      return card.call === 'hidden' ? 'drawAgain' : 'spawn';
    case 'doubleSpawn':
      return 'double';
    case 'enterHorde':
      return 'endStep';
    default:
      return 'spawn';
  }
};

/** Danny Trejo cards, which the engine tracks apart from the bosses. */
export const isTrejoCard = (cardId: string): boolean => {
  const kind = CARDS_BY_ID.get(cardId)?.kind;
  return kind === 'trejo' || kind === 'trejoRush';
};

export const bossTrigger: BossTrigger = (cardId, danger) => {
  const card = CARDS_BY_ID.get(cardId);
  if (card?.kind === 'westernAbomination') return 'abomination';
  if (card?.kind === 'spawn') return card.zombie === 'abomination' && card.counts[DANGER_LEVELS.indexOf(danger)] > 0 ? 'abomination' : undefined; // rulebook p.17
  if (card?.kind === 'necromancer') return 'necromancer';
  if (card?.kind === 'bossCall') return card.boss;
  if (card?.kind !== 'levels') return undefined;
  const level = card.levels[DANGER_LEVELS.indexOf(danger)];
  return level && ABOMINATIONS.has(level.zombie) ? 'abomination' : undefined;
};

/** Whether a card calls an Abomination at a Danger Level; an Invader Abomination card has no levels and always does. */
export function callsAbomination(cardId: string, danger: DangerLevel): boolean {
  const card = CARDS_BY_ID.get(cardId);
  if (card?.kind === 'xenoAbomination') return true;
  if (card?.kind === 'aotdAbomination') return card.counts[DANGER_LEVELS.indexOf(danger)] > 0;
  if (card?.kind === 'classicSpawn') {
    const level = card.levels[DANGER_LEVELS.indexOf(danger)];
    return !!level && CLASSIC_ABOMINATIONS.has(level.zombie);
  }
  return bossTrigger(cardId, danger) === 'abomination';
}

/** How many of `cardIds` call an Abomination at `danger` (without one: at any Danger Level), and their share in whole percent. */
export function abominationShare(cardIds: readonly string[], danger?: DangerLevel): { count: number; percent: number } {
  const levels = danger ? [danger] : DANGER_LEVELS;
  const count = cardIds.filter((id) => levels.some((level) => callsAbomination(id, level))).length;
  return { count, percent: cardIds.length > 0 ? Math.round((count * 100) / cardIds.length) : 0 };
}

const coreIds = (universe: Universe) => universe.optionalSets.filter((set) => set.core).map((set) => set.id);

/** The sets the menu lists: expansions and promos, plus the core boxes when they can be combined. */
export const switchableSets = (universe: Universe): readonly CardSet[] =>
  universe.exclusiveCores ? universe.optionalSets.filter((set) => !set.core) : universe.optionalSets;

function withRequiredBoxes(universe: Universe, expansions: readonly string[], switchedOff?: string): string[] {
  let list = [...expansions];
  for (const set of universe.optionalSets) {
    if (!set.requires || !list.includes(set.id) || list.includes(set.requires)) continue;
    list = switchedOff === set.requires ? list.filter((id) => id !== set.id) : [...list, set.requires];
  }
  return list;
}

/** Keeps one core box on (exclusive cores: exactly one, the changed switch winning) and the boxes an expansion requires. */
export function withCoreBox(universe: Universe, storedExpansions: readonly string[], switchedOff?: string): string[] {
  const expansions = withRequiredBoxes(
    universe,
    universe.id === 'western' ? mergeWesternIronMaidenPacks(storedExpansions) : storedExpansions,
    switchedOff,
  );
  const cores = coreIds(universe);
  if (universe.exclusiveCores) {
    const selected = cores.filter((id) => expansions.includes(id));
    const chosen = switchedOff && selected.includes(switchedOff) ? switchedOff : selected.at(-1)
      ?? cores.find((id) => id !== switchedOff) ?? cores[0];
    return [...expansions.filter((id) => !cores.includes(id)), chosen];
  }
  if (cores.length === 0 || cores.some((id) => expansions.includes(id))) return [...expansions];
  return [...expansions, cores.find((id) => id !== switchedOff) ?? cores[0]];
}

export function allExpansions(universe: Universe, expansions: readonly string[]): string[] {
  const all = switchableSets(universe).filter((set) => !set.mode).map((set) => set.id);
  return withExclusiveMode(universe, withCoreBox(universe, [...all, ...expansions.filter((id) => !all.includes(id))]));
}

/**
 * A way to play (Team vs Team) uses the core boxes alone: switching it on switches the other expansions off, and
 * switching an expansion on switches it off. Without a set just switched on, the expansions win.
 */
export function withExclusiveMode(universe: Universe, expansions: readonly string[], switchedOn?: string): string[] {
  const modes = universe.optionalSets.filter((set) => set.mode).map((set) => set.id);
  const others = universe.optionalSets.filter((set) => !set.mode && !set.core).map((set) => set.id);
  if (!expansions.some((id) => modes.includes(id)) || !expansions.some((id) => others.includes(id))) return [...expansions];
  const dropped = switchedOn !== undefined && modes.includes(switchedOn) ? others : modes;
  return expansions.filter((id) => !dropped.includes(id));
}

export function noExpansions(universe: Universe, expansions: readonly string[]): string[] {
  const cores = coreIds(universe);
  const inUse = universe.exclusiveCores
    ? expansions.filter((id) => cores.includes(id))
    : cores.filter((id) => expansions.includes(id)).slice(0, 1);
  return withCoreBox(universe, inUse);
}

/** A universe with Variants of its own: part of its deck left out, a Classic difficulty mix, the PariZ Guillotine. */
export const hasVariants = (universe: UniverseId) => UNIVERSES[universe].deckParts || universe === 'classic' || universe === 'modern';
