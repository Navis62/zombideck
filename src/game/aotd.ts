import { DANGER_LEVELS, MAX_UNDO, type Rng, shuffle, startsNewStep } from './engine.ts';
import type { AotdPiles, DangerLevel, GameState, SpawnCounts } from './types';

/**
 * Army of the Dead around the shared engine: the Zeus Orders deck of the Zeus Spawn Zone, dealt after the other zones,
 * and the Abominations of the Zombie deck (Valentine, the Queen), each one on the board once at most (rulebook p.17).
 */
export type AotdCards = {
  /** The counts of an Abomination card of the Zombie deck; `undefined` for any other card. */
  abomination: (cardId: string) => SpawnCounts | undefined;
  isZeusOrder: (cardId: string) => boolean;
  /** Killing this Abomination puts Zeus on the board in place of the Zeus Spawn token (the Queen). */
  bringsZeus: (cardId: string) => boolean;
  zeusOrders: readonly string[];
};

export const NO_AOTD: AotdPiles = { zeus: null, onBoard: [], idle: [], gone: [] };

const aotdOf = (state: GameState): AotdPiles => state.piles.aotd ?? NO_AOTD;
const remember = (state: GameState) => [...state.history, state.piles].slice(-MAX_UNDO);
const freshZeus = (cards: AotdCards, rng: Rng, without: readonly string[] = []) => ({
  draw: shuffle(cards.zeusOrders.filter((id) => !without.includes(id)), rng),
  discard: [],
});

/** A new game of the universe: the mission has a Zeus Spawn Zone unless the players say otherwise. */
export function startAotd(state: GameState, cards: AotdCards, zeusZone = true, rng: Rng = Math.random): GameState {
  return { ...state, piles: { ...state.piles, aotd: { ...NO_AOTD, zeus: zeusZone ? freshZeus(cards, rng) : null } } };
}

function drawZeus(zeus: NonNullable<AotdPiles['zeus']>, rng: Rng): { card?: string; zeus: NonNullable<AotdPiles['zeus']> } {
  let { draw, discard } = zeus;
  if (draw.length === 0) {
    if (discard.length === 0) return { zeus };
    draw = shuffle(discard, rng);
    discard = [];
  }
  const [card, ...rest] = draw;
  return { card, zeus: { draw: rest, discard } };
}

const spawnsAt = (counts: SpawnCounts, danger: DangerLevel) => counts[DANGER_LEVELS.indexOf(danger)] > 0;

/** The Abomination cards just dealt: each one spawns its Abomination, unless it is on the board already or a 0 is printed. */
function placeAbominations(aotd: AotdPiles, dealt: readonly string[], danger: DangerLevel, cards: AotdCards): AotdPiles {
  let { onBoard, idle } = aotd;
  for (const card of dealt) {
    const counts = cards.abomination(card);
    if (!counts) continue;
    if (onBoard.includes(card)) idle = [...idle, card];
    else if (spawnsAt(counts, danger)) onBoard = [...onBoard, card];
  }
  return { ...aotd, onBoard, idle };
}

/**
 * A draw: `deal` is the engine's (all zones, or the next zone). The Zeus Spawn Zone comes after the others: all at once,
 * its Zeus Orders card comes with the step; one zone at a time, it is dealt on its own once every zone has its card.
 * The engine never sees the Zeus card, which has its own deck, nor the card of a killed Abomination, out of the game.
 */
export function drawAotd(state: GameState, deal: (state: GameState) => GameState, sequence: boolean, cards: AotdCards, rng: Rng = Math.random): GameState {
  const aotd = aotdOf(state);
  const shownZeus = state.piles.drawn.filter((id) => cards.isZeusOrder(id));
  const zombieCards = state.piles.drawn.filter((id) => !cards.isZeusOrder(id));
  const stepOver = zombieCards.length > 0 && startsNewStep({ ...state, piles: { ...state.piles, drawn: zombieCards } });
  if (sequence && aotd.zeus && stepOver && shownZeus.length === 0) {
    const { card, zeus } = drawZeus(aotd.zeus, rng);
    if (!card) return state;
    return { ...state, history: remember(state), piles: { ...state.piles, drawn: [...state.piles.drawn, card], aotd: { ...aotd, zeus } } };
  }
  const newStep = !sequence || zombieCards.length === 0 || stepOver;
  const zombies: GameState = {
    ...state,
    piles: { ...state.piles, drawn: newStep ? zombieCards.filter((id) => !aotd.gone.includes(id)) : zombieCards },
  };
  const next = deal(zombies);
  if (next === zombies) return state;
  // A new step sends the Zeus card on display to its discard.
  let zeus = aotd.zeus && newStep && shownZeus.length > 0 ? { ...aotd.zeus, discard: [...aotd.zeus.discard, ...shownZeus] } : aotd.zeus;
  const dealt = newStep ? next.piles.drawn : next.piles.drawn.slice(zombieCards.length);
  let drawn = next.piles.drawn;
  if (!sequence && zeus) {
    const pulled = drawZeus(zeus, rng);
    zeus = pulled.zeus;
    if (pulled.card) drawn = [...drawn, pulled.card];
  }
  // One zone at a time, the Zeus card of the step stays on display until the next step.
  if (sequence && !newStep) drawn = [...drawn, ...shownZeus];
  const placed = placeAbominations({ ...aotd, zeus, idle: newStep ? [] : aotd.idle }, dealt, state.danger, cards);
  return { ...next, history: remember(state), piles: { ...next.piles, drawn, aotd: placed } };
}

/** A new Danger Level: the Abomination cards of the step spawn, or not, by the line now read. Not undone, like the engine's. */
export function setAotdDanger(state: GameState, danger: DangerLevel, cards: AotdCards): GameState {
  const aotd = state.piles.aotd;
  if (!aotd) return { ...state, danger };
  let { onBoard } = aotd;
  for (const card of state.piles.drawn) {
    const counts = cards.abomination(card);
    if (!counts || aotd.idle.includes(card) || aotd.gone.includes(card)) continue;
    const spawns = spawnsAt(counts, danger);
    if (spawns && !onBoard.includes(card)) onBoard = [...onBoard, card];
    if (!spawns) onBoard = onBoard.filter((id) => id !== card);
  }
  return { ...state, danger, piles: { ...state.piles, aotd: { ...aotd, onBoard } } };
}

/** The players killed an Abomination: its card leaves the game; killing the Queen puts Zeus on the board. */
export function killAotd(state: GameState, card: string, cards: AotdCards): GameState {
  const aotd = state.piles.aotd;
  if (!aotd?.onBoard.includes(card)) return state;
  const out = (ids: readonly string[]) => ids.filter((id) => id !== card);
  const next: AotdPiles = {
    zeus: cards.bringsZeus(card) ? null : aotd.zeus,
    onBoard: out(aotd.onBoard),
    idle: aotd.idle,
    gone: [...aotd.gone, card],
  };
  return { ...state, history: remember(state), piles: { ...state.piles, draw: out(state.piles.draw), discard: out(state.piles.discard), aotd: next } };
}

/** The mission has a Zeus Spawn Zone (a fresh Zeus Orders deck), or no longer has one (Zeus is on the board). */
export function setZeusZone(state: GameState, on: boolean, cards: AotdCards, rng: Rng = Math.random): GameState {
  const aotd = aotdOf(state);
  if (on === !!aotd.zeus) return state;
  const shown = state.piles.drawn.filter((id) => cards.isZeusOrder(id));
  return { ...state, history: remember(state), piles: { ...state.piles, aotd: { ...aotd, zeus: on ? freshZeus(cards, rng, shown) : null } } };
}

/** Everything back in the decks, the killed Abominations too: the game starts over, with or without its Zeus Spawn Zone. */
export function reshuffleAotd(state: GameState, reshuffle: (state: GameState) => GameState, cards: AotdCards, rng: Rng = Math.random): GameState {
  const aotd = aotdOf(state);
  const next = reshuffle({ ...state, piles: { ...state.piles, drawn: state.piles.drawn.filter((id) => !cards.isZeusOrder(id) && !aotd.gone.includes(id)) } });
  const zeus = aotd.zeus ? freshZeus(cards, rng) : null;
  return {
    ...next,
    history: remember(state),
    piles: { ...next.piles, draw: shuffle([...next.piles.draw, ...aotd.gone], rng), aotd: { ...NO_AOTD, zeus } },
  };
}
