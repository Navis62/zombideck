import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  type Dispatch,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { type ClassicMix, parseClassicMix } from '@/data/classic';
import { DEFAULT_THREAT, parseThreat, type Threat } from '@/data/threat';
import { bossCopiesOf, bossIdsOf, cardIdsOf, UNIVERSES, withCoreBox } from '@/data/universes';
import { deviceLanguage } from '@/i18n/device-language';
import { isLanguage, type Language, type Translate, translator } from '@/i18n/translations';
import { ALL_PARTS, gameKey, isValidSave, removeTrejo, trejoOnBoardAt, UNIVERSE_IDS, upgradeSave } from './engine';
import type { DeckParts, GameState, TrejoChoice, TrejoStage, UniverseId } from './types';

/** The single save of the first betas: no longer read, removed at startup. */
const OLD_GAME_KEY = 'zombideck.game';
const LANGUAGE_KEY = 'zombideck.language';
const EXPANSIONS_KEY = 'zombideck.expansions';
const CARD_DISPLAY_KEY = 'zombideck.cardDisplay';
const DECK_PARTS_KEY = 'zombideck.deckParts';
const HAPTICS_KEY = 'zombideck.haptics';
/** PariZ variant of Modern games: the in-game Guillotine switch is offered. */
const GUILLOTINE_KEY = 'zombideck.guillotine';
const ABOMINATION_SHARE_KEY = 'zombideck.abominationShare';
const ZONE_DISPLAY_KEY = 'zombideck.zoneDisplay';
const UNIVERSE_KEY = 'zombideck.universe';
const CLASSIC_MIX_KEY = 'zombideck.classicMix';
const threatKey = (universe: UniverseId) => `zombideck.threat.${universe}`;
const removedCardsKey = (universe: UniverseId) => `zombideck.removedCards.${universe}`;

/** Each universe has its own list; the modern one keeps the key it had before there were universes. */
const expansionsKey = (universe: UniverseId) =>
  universe === 'modern' ? EXPANSIONS_KEY : `${EXPANSIONS_KEY}.${universe}`;

const isUniverse = (value: string | null): value is UniverseId => UNIVERSE_IDS.includes(value as UniverseId);
type ByUniverse<T> = Record<UniverseId, T>;
const defaultExpansions = (): ByUniverse<string[]> =>
  Object.fromEntries(
    UNIVERSE_IDS.map((universe) => [universe, [...UNIVERSES[universe].defaultExpansions]]),
  ) as unknown as ByUniverse<string[]>;

const noRemovedCards = (): ByUniverse<string[]> =>
  Object.fromEntries(UNIVERSE_IDS.map((universe) => [universe, []])) as unknown as ByUniverse<string[]>;

const noGames = (): ByUniverse<GameState | null> =>
  Object.fromEntries(UNIVERSE_IDS.map((universe) => [universe, null])) as unknown as ByUniverse<GameState | null>;

const defaultThreats = (): ByUniverse<Threat> =>
  Object.fromEntries(UNIVERSE_IDS.map((universe) => [universe, DEFAULT_THREAT])) as unknown as ByUniverse<Threat>;

export type CardDisplay = 'all' | 'current';
const isCardDisplay = (value: string | null): value is CardDisplay => value === 'all' || value === 'current';

export type ZoneDisplay = 'row' | 'sequence';
const isZoneDisplay = (value: string | null): value is ZoneDisplay => value === 'row' || value === 'sequence';

type AppContextValue = {
  game: GameState | null;
  /** The game of every universe, for the carousel. */
  games: ByUniverse<GameState | null>;
  setGame: (update: (game: GameState | null) => GameState | null) => void;
  /** Starts or replaces the game of another universe (the other team of Team vs Team). */
  setGameOf: (universe: UniverseId, game: GameState) => void;
  /** Danny Trejo on the board in the current game (`none` without a game). */
  trejoStage: TrejoStage;
  /** What a Trejo card on display resolved to: 1 Activate, 2 Transform, 3 Spawn; undefined for any other card. */
  trejoChoice: (cardId: string) => TrejoChoice | undefined;
  /** Whether the Trejobomination counts as an Abomination on the board for this card of the last Spawn step (see `trejoOnBoardAt`). */
  trejoOnBoard: (cardId: string) => boolean;
  /** The players killed the Trejobomination (undoable). */
  removeTrejo: () => void;
  language: Language;
  setLanguage: (language: Language) => void;
  /** The era picked in the carousel: its sets fill the menu, the expansions and the next game. */
  universe: UniverseId;
  setUniverse: (universe: UniverseId) => void;
  expansions: string[];
  /** Takes the new list or, for changes made in quick succession, a function of the current one. */
  setExpansions: Dispatch<SetStateAction<string[]>>;
  /** Bosses left out and Threat of the current universe, for the next game. */
  threat: Threat;
  setThreat: Dispatch<SetStateAction<Threat>>;
  /** Cards of the current universe the players took out of the deck one by one (ids), for the next game. */
  removedCards: string[];
  setRemovedCards: Dispatch<SetStateAction<string[]>>;
  /** The cards taken out of another universe's deck (the other team of Team vs Team). */
  removedCardsOf: (universe: UniverseId) => string[];
  cardDisplay: CardDisplay;
  setCardDisplay: (cardDisplay: CardDisplay) => void;
  deckParts: DeckParts;
  setDeckParts: (deckParts: DeckParts) => void;
  haptics: boolean;
  setHaptics: (haptics: boolean) => void;
  /** PariZ: Modern games offer the Guillotine Spawn token. */
  guillotine: boolean;
  setGuillotine: (guillotine: boolean) => void;
  /** Show on the deck how many of the cards left call an Abomination at the current Danger Level. */
  abominationShare: boolean;
  setAbominationShare: (abominationShare: boolean) => void;
  zoneDisplay: ZoneDisplay;
  setZoneDisplay: (zoneDisplay: ZoneDisplay) => void;
  /** Which Season 1 cards a new Classic deck keeps (the official combinations). */
  classicMix: ClassicMix;
  setClassicMix: (classicMix: ClassicMix) => void;
  t: Translate;
};

const AppContext = createContext<AppContextValue | null>(null);

function save(key: string, value: string, what: string) {
  AsyncStorage.setItem(key, value).catch((error) => console.warn(`Could not save the ${what}`, error));
}

function parseSave(raw: string | null, universe: UniverseId): GameState | null {
  if (!raw) return null;
  try {
    const parsed = upgradeSave(JSON.parse(raw));
    return isValidSave(parsed, cardIdsOf, bossIdsOf, bossCopiesOf) && parsed.universe === universe ? parsed : null;
  } catch {
    return null;
  }
}

function parseExpansions(raw: string | null, fallback: readonly string[]): string[] {
  if (!raw) return [...fallback];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function parseDeckParts(raw: string | null): DeckParts {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== 'object') return ALL_PARTS;
    const { easy, hard, extra } = parsed as Record<string, unknown>;
    if (typeof easy !== 'boolean' || typeof hard !== 'boolean' || typeof extra !== 'boolean') return ALL_PARTS;
    return easy || hard ? { easy, hard, extra } : ALL_PARTS;
  } catch {
    return ALL_PARTS;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [games, setGames] = useState<ByUniverse<GameState | null>>(noGames);
  const [language, setLanguage] = useState<Language>(deviceLanguage);
  const [universe, setUniverse] = useState<UniverseId>('modern');
  const [allExpansions, setAllExpansions] = useState<ByUniverse<string[]>>(defaultExpansions);
  const [allThreats, setAllThreats] = useState<ByUniverse<Threat>>(defaultThreats);
  const [allRemovedCards, setAllRemovedCards] = useState<ByUniverse<string[]>>(noRemovedCards);
  const [cardDisplay, setCardDisplay] = useState<CardDisplay>('current');
  const [deckParts, setDeckParts] = useState<DeckParts>(ALL_PARTS);
  const [haptics, setHaptics] = useState(true);
  const [guillotine, setGuillotine] = useState(false);
  const [abominationShare, setAbominationShare] = useState(true);
  const [zoneDisplay, setZoneDisplay] = useState<ZoneDisplay>('row');
  const [classicMix, setClassicMix] = useState<ClassicMix>('full');

  useEffect(() => {
    const keys = [LANGUAGE_KEY, UNIVERSE_KEY, CARD_DISPLAY_KEY, DECK_PARTS_KEY, HAPTICS_KEY, GUILLOTINE_KEY, ABOMINATION_SHARE_KEY, ZONE_DISPLAY_KEY, CLASSIC_MIX_KEY];
    AsyncStorage.multiGet([...keys, ...UNIVERSE_IDS.map(gameKey), ...UNIVERSE_IDS.map(expansionsKey), ...UNIVERSE_IDS.map(threatKey), ...UNIVERSE_IDS.map(removedCardsKey)])
      .then((entries) => {
        const stored = new Map(entries);
        const read = (key: string) => stored.get(key) ?? null;
        setGames(
          Object.fromEntries(UNIVERSE_IDS.map((id) => [id, parseSave(read(gameKey(id)), id)])) as unknown as ByUniverse<GameState | null>,
        );
        AsyncStorage.removeItem(OLD_GAME_KEY).catch(() => {});
        const savedLanguage = read(LANGUAGE_KEY);
        if (isLanguage(savedLanguage)) setLanguage(savedLanguage);
        const savedUniverse = read(UNIVERSE_KEY);
        if (isUniverse(savedUniverse)) setUniverse(savedUniverse);
        setAllExpansions(
          Object.fromEntries(
            UNIVERSE_IDS.map((id) => [id, withCoreBox(UNIVERSES[id], parseExpansions(read(expansionsKey(id)), UNIVERSES[id].defaultExpansions))]),
          ) as unknown as ByUniverse<string[]>,
        );
        setAllThreats(
          Object.fromEntries(UNIVERSE_IDS.map((id) => [id, parseThreat(read(threatKey(id)), UNIVERSES[id].bosses?.rules)])) as unknown as ByUniverse<Threat>,
        );
        setAllRemovedCards(
          Object.fromEntries(UNIVERSE_IDS.map((id) => [id, parseExpansions(read(removedCardsKey(id)), [])])) as unknown as ByUniverse<string[]>,
        );
        const savedCardDisplay = read(CARD_DISPLAY_KEY);
        const savedZoneDisplay = read(ZONE_DISPLAY_KEY);
        const savedDeckParts = read(DECK_PARTS_KEY);
        const savedHaptics = read(HAPTICS_KEY);
        if (isCardDisplay(savedCardDisplay)) setCardDisplay(savedCardDisplay);
        setDeckParts(parseDeckParts(savedDeckParts));
        setHaptics(savedHaptics !== 'off');
        setGuillotine(read(GUILLOTINE_KEY) === 'on');
        setAbominationShare(read(ABOMINATION_SHARE_KEY) !== 'off');
        if (isZoneDisplay(savedZoneDisplay)) setZoneDisplay(savedZoneDisplay);
        setClassicMix(parseClassicMix(read(CLASSIC_MIX_KEY)));
      })
      .catch((error) => console.warn('Could not load the saved game', error))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    // No game can mean the save failed to load: leave it in storage until a new game replaces it.
    if (!loaded) return;
    for (const id of UNIVERSE_IDS) {
      const game = games[id];
      if (game) save(gameKey(id), JSON.stringify(game), 'game');
    }
  }, [games, loaded]);

  const game = games[universe];
  const setGame = useCallback(
    (update: (game: GameState | null) => GameState | null) =>
      setGames((all) => ({ ...all, [universe]: update(all[universe]) })),
    [universe],
  );

  const setGameOf = useCallback((id: UniverseId, next: GameState) => setGames((all) => ({ ...all, [id]: next })), []);

  const trejoStage: TrejoStage = game?.piles.trejo.stage ?? 'none';
  const trejoChoice = useCallback((cardId: string) => game?.piles.trejo.resolved[cardId], [game]);
  const trejoOnBoard = useCallback(
    (cardId: string) => (game ? trejoOnBoardAt(game.piles.trejo, game.piles.drawn)(cardId) : false),
    [game],
  );
  const removeTrejoFromBoard = useCallback(() => setGame((current) => (current ? removeTrejo(current) : current)), [setGame]);

  const chooseLanguage = useCallback((next: Language) => {
    setLanguage(next);
    save(LANGUAGE_KEY, next, 'language');
  }, []);

  const chooseUniverse = useCallback((next: UniverseId) => {
    setUniverse(next);
    save(UNIVERSE_KEY, next, 'universe');
  }, []);

  const expansions = allExpansions[universe];
  const setExpansions = useCallback<Dispatch<SetStateAction<string[]>>>(
    (update) =>
      setAllExpansions((all) => ({
        ...all,
        [universe]: typeof update === 'function' ? update(all[universe]) : update,
      })),
    [universe],
  );

  // Saved from the state rather than in the setter, so updates computed from the current list are saved too.
  useEffect(() => {
    if (!loaded) return;
    for (const id of UNIVERSE_IDS) save(expansionsKey(id), JSON.stringify(allExpansions[id]), 'expansions');
  }, [allExpansions, loaded]);

  const threat = allThreats[universe];
  const setThreat = useCallback<Dispatch<SetStateAction<Threat>>>(
    (update) =>
      setAllThreats((all) => ({
        ...all,
        [universe]: typeof update === 'function' ? update(all[universe]) : update,
      })),
    [universe],
  );

  useEffect(() => {
    if (!loaded) return;
    for (const id of UNIVERSE_IDS) save(threatKey(id), JSON.stringify(allThreats[id]), 'threat');
  }, [allThreats, loaded]);

  const removedCards = allRemovedCards[universe];
  const setRemovedCards = useCallback<Dispatch<SetStateAction<string[]>>>(
    (update) =>
      setAllRemovedCards((all) => ({
        ...all,
        [universe]: typeof update === 'function' ? update(all[universe]) : update,
      })),
    [universe],
  );
  const removedCardsOf = useCallback((id: UniverseId) => allRemovedCards[id], [allRemovedCards]);

  useEffect(() => {
    if (!loaded) return;
    for (const id of UNIVERSE_IDS) save(removedCardsKey(id), JSON.stringify(allRemovedCards[id]), 'cards taken out');
  }, [allRemovedCards, loaded]);

  const chooseCardDisplay = useCallback((next: CardDisplay) => {
    setCardDisplay(next);
    save(CARD_DISPLAY_KEY, next, 'card display');
  }, []);

  const chooseDeckParts = useCallback((next: DeckParts) => {
    setDeckParts(next);
    save(DECK_PARTS_KEY, JSON.stringify(next), 'deck parts');
  }, []);

  const chooseHaptics = useCallback((next: boolean) => {
    setHaptics(next);
    save(HAPTICS_KEY, next ? 'on' : 'off', 'vibration');
  }, []);

  const chooseGuillotine = useCallback((next: boolean) => {
    setGuillotine(next);
    save(GUILLOTINE_KEY, next ? 'on' : 'off', 'Guillotine');
  }, []);

  const chooseAbominationShare = useCallback((next: boolean) => {
    setAbominationShare(next);
    save(ABOMINATION_SHARE_KEY, next ? 'on' : 'off', 'Abomination share');
  }, []);

  const chooseZoneDisplay = useCallback((next: ZoneDisplay) => {
    setZoneDisplay(next);
    save(ZONE_DISPLAY_KEY, next, 'zone display');
  }, []);

  const chooseClassicMix = useCallback((next: ClassicMix) => {
    setClassicMix(next);
    save(CLASSIC_MIX_KEY, next, 'Season 1 combination');
  }, []);

  const value = useMemo(
    () => ({
      game,
      games,
      setGame,
      setGameOf,
      trejoStage,
      trejoChoice,
      trejoOnBoard,
      removeTrejo: removeTrejoFromBoard,
      language,
      setLanguage: chooseLanguage,
      universe,
      setUniverse: chooseUniverse,
      expansions,
      setExpansions,
      threat,
      setThreat,
      removedCards,
      setRemovedCards,
      removedCardsOf,
      cardDisplay,
      setCardDisplay: chooseCardDisplay,
      deckParts,
      setDeckParts: chooseDeckParts,
      haptics,
      setHaptics: chooseHaptics,
      guillotine,
      setGuillotine: chooseGuillotine,
      abominationShare,
      setAbominationShare: chooseAbominationShare,
      zoneDisplay,
      setZoneDisplay: chooseZoneDisplay,
      classicMix,
      setClassicMix: chooseClassicMix,
      t: translator(language),
    }),
    [
      game,
      games,
      setGame,
      setGameOf,
      trejoStage,
      trejoChoice,
      trejoOnBoard,
      removeTrejoFromBoard,
      language,
      chooseLanguage,
      universe,
      chooseUniverse,
      expansions,
      setExpansions,
      threat,
      setThreat,
      removedCards,
      setRemovedCards,
      removedCardsOf,
      cardDisplay,
      chooseCardDisplay,
      deckParts,
      chooseDeckParts,
      haptics,
      chooseHaptics,
      guillotine,
      chooseGuillotine,
      abominationShare,
      chooseAbominationShare,
      zoneDisplay,
      chooseZoneDisplay,
      classicMix,
      chooseClassicMix,
    ],
  );

  if (!loaded) return null;
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Cards drawn inside it show all four Danger Levels, whatever the option says (the list of the deck's cards). */
const ForcedCardDisplay = createContext<CardDisplay | null>(null);
export const AllLevels = ({ children }: { children: ReactNode }) => (
  <ForcedCardDisplay.Provider value="all">{children}</ForcedCardDisplay.Provider>
);

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  const forced = useContext(ForcedCardDisplay);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return forced && forced !== value.cardDisplay ? { ...value, cardDisplay: forced } : value;
}
