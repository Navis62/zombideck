import type { DangerLevel } from '@/game/types';
import type { Language } from '@/i18n/translations';

export const COLORS = {
  background: '#14130f',
  surface: '#23211b',
  border: '#3a372e',
  text: '#f2efe6',
  muted: '#a7a292',
  accent: '#c8372d',
  warning: '#e8b23a',
  /** Over a card taken out of the deck. */
  removedVeil: 'rgba(9, 14, 12, 0.72)',
};

export const CARD_COLORS = {
  body: '#e9a93c',
  ink: '#1b1a15',
  back: '#1b1a15',
  spawn: { background: '#1b1a15', text: '#ffffff' },
  rush: { background: '#f4b71f', text: '#1b1a15' },
  extra: { background: '#e5261f', text: '#1b1a15' },
  parchment: '#efe3c6',
  parchmentRow: '#f8f0dc',
  parchmentInk: '#3b2a1a',
  fantasyFrame: '#8f1d1d',
  horde: '#2f7d3a',
};

export const MODERN_COLORS = {
  spawn: { background: '#0b0b0b', text: '#ffffff' },
  rush: { background: '#fed000', text: '#0b0b0b' },
  extra: { background: '#db121a', text: '#0b0b0b' },
  abomination: { background: '#0b0b0b', text: '#fed000' },
  paper: '#ffffff',
  paperInk: '#0b0b0b',
  labelShadow: '#0b0b0b',
  levels: { red: '#dc0f20', orange: '#e87c00', yellow: '#fed100', blue: '#4594b2' } satisfies Record<DangerLevel, string>,
};

/** Drawn fallbacks for the parts missing from `fantasy-parts.ts`. */
export const FANTASY_COLORS = {
  plate: '#f3e9cf',
  plateEdge: '#8a6f4a',
  row: '#f1e6cb',
  rowEdge: '#a38a63',
  iron: '#4b4a50',
  ironLight: '#a9a8ad',
  ironPlate: '#e9e1cc',
  silhouette: '#6f604d',
  smokeDark: '#3a0c0a',
  frameEdge: '#5e1010',
  edge: '#f1e8d2',
  dim: 'rgba(59, 42, 26, 0.09)',
  flameInk: '#3b2a1a',
};

export const FANTASY_FONT_FILES = {
  'Almendra-Bold': require('../assets/fantasy/fonts/Almendra-Bold.ttf'),
  'Almendra-BoldItalic': require('../assets/fantasy/fonts/Almendra-BoldItalic.ttf'),
} as const;

export type FantasyFonts = { title: string; name: string; count: string; italic: 'normal' | 'italic' };

// Almendra's old-style figures read "x1" as "XI", so counts always use PT Serif.
export const fantasyFonts = (language: Language): FantasyFonts => {
  if (CYRILLIC.includes(language)) return { title: 'PTSerif-Bold', name: 'PTSerif-Bold', count: 'PTSerif-Bold', italic: 'italic' };
  if (LATIN_EXTENDED.includes(language)) return { title: 'ZillaSlab-Bold', name: 'ZillaSlab-Bold', count: 'PTSerif-Bold', italic: 'italic' };
  return { title: 'Almendra-Bold', name: 'Almendra-BoldItalic', count: 'PTSerif-Bold', italic: 'normal' };
};

export const INVADER_COLORS = {
  header: { background: '#0d2230', text: '#e8f6fa' },
  face: '#2a7f95',
  panel: '#0d2230',
  hazardBase: '#0d2230',
  hazardStripe: '#2fb5c4',
  hazardAlert: '#e5261f',
  backdrop: '#4a0d12',
  tabShadow: '#111820',
  ruleInk: '#ffe3e0',
  plateInk: '#ffffff',
  badgeInk: '#ffffff',
  tabInk: '#ffffff',
};

export const WESTERN_COLORS = {
  header: { background: '#e0b072', text: '#1f1208' },
  inkGlow: 'rgba(255, 238, 205, 0.75)',
  face: '#b9803f',
  panel: '#d9a866',
  plankDark: '#8a5a2b',
  grain: '#a9763a',
  brush: '#b3261a',
  paper: '#f4ead3',
  paperInk: '#3a2410',
  labelEdge: '#6b4a24',
  hazardBase: '#3b2412',
  hazardStripe: '#c8924d',
  hazardAlert: '#b3261a',
};

// Fonts are SIL OFL, loaded at runtime. Rye lacks Polish/Czech accents and Cyrillic; Zilla Slab has all Latin; PT Serif has Cyrillic.
export const WESTERN_FONT_FILES = {
  Rye: require('../assets/western/fonts/Rye-Regular.ttf'),
  'ZillaSlab-Bold': require('../assets/western/fonts/ZillaSlab-Bold.ttf'),
  'ZillaSlab-SemiBold': require('../assets/western/fonts/ZillaSlab-SemiBold.ttf'),
  'PTSerif-Bold': require('../assets/western/fonts/PTSerif-Bold.ttf'),
} as const;

export type WesternFonts = { title: string; count: string; text: string };

const CYRILLIC: readonly Language[] = ['ru', 'uk'];
// Rye and Almendra lack the Polish and Czech letters.
const LATIN_EXTENDED: readonly Language[] = ['pl', 'cs'];

export const westernFonts = (language: Language): WesternFonts => {
  if (CYRILLIC.includes(language)) return { title: 'PTSerif-Bold', count: 'PTSerif-Bold', text: 'PTSerif-Bold' };
  return { title: LATIN_EXTENDED.includes(language) ? 'ZillaSlab-Bold' : 'Rye', count: 'ZillaSlab-Bold', text: 'ZillaSlab-SemiBold' };
};

// Barlow Condensed has no Cyrillic: Russian and Ukrainian use Play.
export const INVADER_FONT_FILES = {
  'BarlowCondensed-Bold': require('../assets/invader/fonts/BarlowCondensed-Bold.ttf'),
  'BarlowCondensed-Medium': require('../assets/invader/fonts/BarlowCondensed-Medium.ttf'),
  'Play-Bold': require('../assets/invader/fonts/Play-Bold.ttf'),
} as const;

export type InvaderFonts = { title: string; count: string; text: string };

export const invaderFonts = (language: Language): InvaderFonts =>
  CYRILLIC.includes(language)
    ? { title: 'Play-Bold', count: 'Play-Bold', text: 'Play-Bold' }
    : { title: 'BarlowCondensed-Bold', count: 'BarlowCondensed-Bold', text: 'BarlowCondensed-Medium' };

export const MARVEL_COLORS = {
  zombie: { header: { background: '#243645', text: '#f1f5f7' }, face: '#16222b', sky: '#4f6f83' },
  hero: { header: { background: '#2f4219', text: '#f4f6ea' }, face: '#1d2a10', sky: '#7d8a4a' },
  extra: { background: '#c9231b', text: '#ffffff' },
  rush: { background: '#f0a01c', text: '#1b1209' },
  plateOrange: '#d8532b',
  plateMaroon: '#8f1c24',
  plateInk: '#ffffff',
  ruleBox: '#efe6c9',
  ruleInk: '#1c1812',
  tabInk: '#ffffff',
  tabShade: 'rgba(12, 12, 14, 0.5)',
  sidearm: '#2c3547',
  hazardBase: '#0c0c0e',
  hazardStripe: '#d8532b',
  hazardAlert: '#f0a01c',
  levels: { red: '#b3181f', orange: '#d8421e', yellow: '#d9962a', blue: '#4f8077' } satisfies Record<DangerLevel, string>,
};

// Anton and Bangers are SIL OFL, loaded at runtime; neither has Cyrillic, so Russian and Ukrainian use Play. The rule text borrows the Invader condensed faces.
export const MARVEL_FONT_FILES = {
  Anton: require('../assets/marvel/fonts/Anton-Regular.ttf'),
  Bangers: require('../assets/marvel/fonts/Bangers-Regular.ttf'),
} as const;

export type MarvelFonts = { title: string; count: string; text: string };

export const marvelFonts = (language: Language, mode: 'zombie' | 'hero'): MarvelFonts =>
  CYRILLIC.includes(language)
    ? { title: 'Play-Bold', count: 'Play-Bold', text: 'Play-Bold' }
    : { title: mode === 'zombie' ? 'Anton' : 'Bangers', count: 'Anton', text: 'BarlowCondensed-Medium' };

/** Colours of the 1st edition cards, picked on the scans: light grey sky, a dark band, then the ground of the box. */
export const CLASSIC_COLORS = {
  label: '#f5f4f0',
  ink: '#151515',
  count: '#ffffff',
  number: '#8d8d88',
  veil: 'rgba(16, 16, 16, 0.55)',
  levels: { red: '#d0202a', orange: '#ea6a1c', yellow: '#f4b81c', blue: '#2b93c6' } satisfies Record<DangerLevel, string>,
  header: { background: '#dcdcd7', text: '#151515' },
  face: '#2b2b29',
  panel: '#3a3a37',
  hazardBase: '#151515',
  hazardStripe: '#b81f25',
  hazardAlert: '#dcdcd7',
};

export type ClassicFonts = { title: string; text: string };

export const classicFonts = (language: Language): ClassicFonts =>
  CYRILLIC.includes(language) ? { title: 'Play-Bold', text: 'Play-Bold' } : { title: 'Anton', text: 'Anton' };

/** Night of the Living Dead, as printed: off-white strips and boxes with a black ink outline on a sepia field. */
export const NOLD_COLORS = {
  box: '#f4f2ec',
  ink: '#151515',
  inkLight: '#f4f2ec',
  number: '#4a4642',
  veil: 'rgba(30, 18, 12, 0.55)',
  levels: { red: '#c8202b', orange: '#ec6f22', yellow: '#f2b51e', blue: '#2d93c4' } satisfies Record<DangerLevel, string>,
  header: { background: '#ede8dd', text: '#151515' },
  face: '#5a3424',
  panel: '#2a1a14',
  hazardBase: '#141414',
  hazardStripe: '#ede8dd',
  hazardAlert: '#c8202b',
};

/** Army of the Dead, as printed: neon tubes (pink titles, a tube per Danger Level) on black, over Las Vegas bokeh. */
export const AOTD_COLORS = {
  neon: '#ff3aa8',
  zeusNeon: '#ff4a3a',
  ink: '#ffffff',
  box: 'rgba(8, 4, 14, 0.86)',
  number: '#f3d4ea',
  veil: 'rgba(8, 4, 14, 0.6)',
  glow: 'rgba(255, 58, 168, 0.75)',
  zeusGlow: 'rgba(255, 74, 58, 0.75)',
  levels: { red: '#ff3b3b', orange: '#ff8a1e', yellow: '#ffe14a', blue: '#3fb8ff' } satisfies Record<DangerLevel, string>,
  header: { background: '#1a0a24', text: '#ff3aa8' },
  face: '#1a0a24',
  panel: '#12071a',
  idle: 'rgba(8, 4, 14, 0.82)',
  hazardBase: '#0c0612',
  hazardStripe: '#ff3aa8',
  hazardAlert: '#2fe0e8',
};

export type AotdFonts = { title: string; count: string; text: string };

export const aotdFonts = (language: Language): AotdFonts =>
  CYRILLIC.includes(language)
    ? { title: 'Play-Bold', count: 'Play-Bold', text: 'Play-Bold' }
    : { title: 'Anton', count: 'Anton', text: 'BarlowCondensed-Bold' };

export type NoldFonts = { title: string; count: string; text: string; bold: string };

export const noldFonts = (language: Language): NoldFonts =>
  CYRILLIC.includes(language)
    ? { title: 'Play-Bold', count: 'Play-Bold', text: 'Play-Bold', bold: 'Play-Bold' }
    : { title: 'Anton', count: 'Anton', text: 'BarlowCondensed-Medium', bold: 'BarlowCondensed-Bold' };

export const DANGER_COLORS: Record<DangerLevel, { background: string; text: string }> = {
  blue: { background: '#2f6fb5', text: '#ffffff' },
  yellow: { background: '#e8c53a', text: '#1b1a15' },
  orange: { background: '#e5822b', text: '#1b1a15' },
  red: { background: '#c8372d', text: '#ffffff' },
};

export const PRESSED = { opacity: 0.7 };
