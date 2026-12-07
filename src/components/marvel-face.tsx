import type { ReactNode } from 'react';
import { Image, type ImageSourcePropType, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { type MarvelMode, marvelModeOf } from '@/data/marvel';
import { DANGER_LEVELS } from '@/game/engine';
import { useApp } from '@/game/store';
import type { DangerLevel, MarvelAction, MarvelCard, MarvelEnemy } from '@/game/types';
import type { Translate } from '@/i18n/translations';
import { CARD_COLORS, MARVEL_COLORS, type MarvelFonts, marvelFonts } from '@/theme';

/**
 * A card is drawn from blank parts like the printed one: its background, the character cut out of the official art, then the
 * Danger Level tabs, title plate, rule box and number tag written in the player's language (boxes are shares of the card).
 */
type Box = { left: number; top: number; width: number; height: number };
type RowSpec = { kind: 'tab' | 'bar'; left: number; top: number; pitch: number; height: number };
/** `reach`: how much wider than its box a wide figure may grow, running over the card's edges; `shift`: moved across, as a share of the card width. */
type Figure = { source: ImageSourcePropType; aspect: number; reach?: number; shift?: number };
type Backdrop = 'spawn' | 'rush' | 'special' | 'hero';
type Template = { picture: Box; plate: Box; rule?: Box };
type Layout = Template & {
  figure: Figure;
  backdrop: Backdrop;
  rows?: RowSpec;
  sidearm?: Box;
  noNumber?: true;
};

const DESIGN_WIDTH = 230;
const CARD_RATIO = 88 / 63;
const CARD_HEIGHT = DESIGN_WIDTH * CARD_RATIO;
const PRINTED_LEVELS = [...DANGER_LEVELS].reverse();

const SINGLE_ROW_SCALE = 1.75;
/** Bar text: largest size as a share of the bar height, and a line tall enough for the accent of a capital ("RÔDEUR", not cut to look like a diaeresis). */
const BAR_TEXT_MAX = 0.5;
const BAR_LINE = 1.35;
const CURRENT_ROW = { grow: 0.012, left: 0.035 };
const BOX_PADDING = 5;
/** The Sidearm profile panel under its plate (share of the card height), set in from the plate's slanted left end (share of the card width). */
const SIDEARM_PROFILE_HEIGHT = 0.12;
/** The Sidearm plate: its width (share of the card width) and height (share of the card height). */
const SIDEARM_WIDTH = 0.7;
const SIDEARM_PLATE_HEIGHT = 0.1;
const SIDEARM_PROFILE_INDENT = 0.05;
/** Sizes in the Sidearm profile, in design px: the weapon type icon fills its height on the left, each stat icon sits above its value. */
const SIDEARM_ICON = 17;
const SIDEARM_TYPE_ICON = 32;
const SIDEARM_VALUE_SIZE = 17;
/** The enlarge button (zoom-button.tsx: 30 px + 6 px inset, plus a margin) covers the bottom-left corner in screen px. */
const ZOOM_CLEARANCE = 40;
const NUMBER_BOX: Box = { left: 0.83, top: 0.935, width: 0.15, height: 0.048 };
const NUMBER_SIZE = 9;
/** The plates lean and the Hero Mode one has its shadow on the right: the title keeps clear of their ends (shares of the plate width). */
const PLATE_INSET = { zombie: { left: 0.06, right: 0.07 }, hero: { left: 0.07, right: 0.12 } };

/** Letter width as a share of the font size, measured in the browser on capitals (titles) and mixed case (rules); the widest face stands for every language when a rule is told to go on the back. */
const TITLE_EM = { zombie: 0.47, hero: 0.44, cyrillic: 0.68 };
const RULE_EM = { latin: 0.42, cyrillic: 0.58 };
const TITLE_FIT = { max: 22, min: 9, line: 1.02, lines: 2 };
/** Smallest title size (design px) kept on one line before the title breaks onto two. */
const TITLE_ONE_LINE_MIN = 13;
const RULE_FIT = { max: 15, min: 8, line: 1.12 };
/** Space between the title plate and the rule box under it, as a share of the card height. */
const PLATE_GAP = 0.008;

const figure = (source: ImageSourcePropType, width: number, height: number, reach?: number, shift?: number): Figure => ({ source, aspect: width / height, reach, shift });

/** Characters printed the same way in both modes. */
const COMMON_FIGURES = {
  hydra: figure(require('../../assets/marvel/common/hydra-soldier-clean.png'), 642, 782),
  sentinel: figure(require('../../assets/marvel/common/sentinel-clean.png'), 820, 830),
};
const ZOMBIE_FIGURES = {
  trooper: figure(require('../../assets/marvel/zombie-mode/trooper-clean.png'), 956, 1340),
  guard: figure(require('../../assets/marvel/zombie-mode/guard-clean.png'), 1089, 1340),
  specialist: figure(require('../../assets/marvel/zombie-mode/specialist-clean.png'), 1362, 1340, 1.2, -0.09),
  superHero: figure(require('../../assets/marvel/zombie-mode/super-hero-silhouette.png'), 700, 1000),
  airdrop: figure(require('../../assets/marvel/zombie-mode/specialist-airdrop-clean.png'), 1427, 1340, 1.15, 0.12),
  openFire: figure(require('../../assets/marvel/zombie-mode/troopers-open-fire-clean.png'), 1141, 1340),
  escorted: figure(require('../../assets/marvel/zombie-mode/bystander-silhouette.png'), 225, 531),
  surfer: figure(require('../../assets/marvel/zombie-mode/silver-surfer-clean.png'), 535, 451, 1.4, 0.14),
};
const HERO_FIGURES = {
  walker: figure(require('../../assets/marvel/hero-mode/walker-clean.png'), 1053, 1493),
  brute: figure(require('../../assets/marvel/hero-mode/brute-clean.png'), 1254, 1254),
  runner: figure(require('../../assets/marvel/hero-mode/runner-clean.png'), 1284, 1225, 1, 0.08),
  zombieHero: figure(require('../../assets/marvel/hero-mode/zombie-hero-silhouette.png'), 700, 1000),
  multiplication: figure(require('../../assets/marvel/hero-mode/multiple-man-multiplication-clean.png'), 888, 1340),
  hidden: figure(require('../../assets/marvel/hero-mode/hidden-bystander-silhouette.png'), 225, 531),
  surfer: figure(require('../../assets/marvel/hero-mode/silver-surfer-clean.png'), 673, 633, 1.4, 0.14),
};

const BACKDROPS: Record<MarvelMode, Record<Backdrop, ImageSourcePropType>> = {
  zombie: {
    spawn: require('../../assets/marvel/zombie-mode/cards/background-spawn.jpg'),
    rush: require('../../assets/marvel/zombie-mode/cards/background-rush.jpg'),
    special: require('../../assets/marvel/zombie-mode/cards/background-special.jpg'),
    hero: require('../../assets/marvel/zombie-mode/cards/background-hero.jpg'),
  },
  hero: {
    spawn: require('../../assets/marvel/hero-mode/cards/background-spawn.jpg'),
    rush: require('../../assets/marvel/hero-mode/cards/background-rush.jpg'),
    special: require('../../assets/marvel/hero-mode/cards/background-special.jpg'),
    hero: require('../../assets/marvel/hero-mode/cards/background-hero.jpg'),
  },
};

/** Tintable parts: the shape filled with the colour of the level or card kind, the white outline and halftone over it. */
const PARTS = {
  tab: { fill: require('../../assets/marvel/cards/count-tab-fill.png'), edge: require('../../assets/marvel/cards/count-tab.png') },
  bar: { fill: require('../../assets/marvel/cards/extra-bar-fill.png'), edge: require('../../assets/marvel/cards/extra-bar.png') },
  zombie: { fill: require('../../assets/marvel/cards/title-plate-fill.png'), edge: require('../../assets/marvel/cards/title-plate.png') },
  hero: { fill: require('../../assets/marvel/cards/title-plate-hero-fill.png'), edge: require('../../assets/marvel/cards/title-plate-hero.png') },
};
const RULE_BOX = require('../../assets/marvel/cards/rule-box.png');
/** The weapon profile printed under the Sidearm plate: its panel, the ranged weapon type, Range, Dice and Accuracy. */
const WEAPON = {
  panel: require('../../assets/marvel/cards/weapon-profile.png'),
  ranged: require('../../assets/marvel/cards/icon-weapon-ranged.png'),
  range: require('../../assets/marvel/cards/icon-range.png'),
  dice: require('../../assets/marvel/cards/icon-dice.png'),
  accuracy: require('../../assets/marvel/cards/icon-accuracy.png'),
};
const NUMBER_TAG = require('../../assets/marvel/cards/number-tag.png');

const TABS: RowSpec = { kind: 'tab', left: 0.705, top: 0.035, pitch: 0.15, height: 0.148 };
const BARS: RowSpec = { kind: 'bar', left: 0.4, top: 0.04, pitch: 0.135, height: 0.12 };

const STANDING: Template = {
  picture: { left: -0.02, top: 0.02, width: 0.92, height: 0.81 },
  plate: { left: 0.04, top: 0.825, width: 0.66, height: 0.125 },
};
/** The character keeps the size of a plain card; the plate and the rule box, as tall as their text, stand over its feet. */
const RULED: Required<Template> = {
  picture: STANDING.picture,
  plate: { left: 0.04, top: 0.6, width: 0.65, height: 0.12 },
  rule: { left: 0.04, top: 0.73, width: 0.74, height: 0.245 },
};
const BUST: Required<Template> = {
  picture: STANDING.picture,
  plate: { left: 0.04, top: 0.45, width: 0.65, height: 0.12 },
  rule: { left: 0.04, top: 0.58, width: 0.74, height: 0.395 },
};

const spawn = (figure: Figure): Layout => ({ ...STANDING, figure, backdrop: 'spawn', rows: TABS });
const ruled = (figure: Figure, rest: Partial<Layout> = {}): Layout => ({ ...RULED, figure, backdrop: 'special', ...rest });

const ZOMBIE_LAYOUTS = {
  trooper: spawn(ZOMBIE_FIGURES.trooper),
  guard: spawn(ZOMBIE_FIGURES.guard),
  specialist: spawn(ZOMBIE_FIGURES.specialist),
  superHero: { ...spawn(ZOMBIE_FIGURES.superHero), backdrop: 'hero' },
  airdrop: ruled(ZOMBIE_FIGURES.airdrop, { rows: TABS }),
  openFire: ruled(ZOMBIE_FIGURES.openFire, { sidearm: { left: 0.3, top: 0.04, width: SIDEARM_WIDTH, height: SIDEARM_PLATE_HEIGHT } }),
  escorted: ruled(ZOMBIE_FIGURES.escorted, { backdrop: 'spawn', rows: TABS }),
  hydra: spawn(COMMON_FIGURES.hydra),
  sentinel: ruled(COMMON_FIGURES.sentinel, { backdrop: 'spawn', rows: TABS }),
  surfer: ruled(ZOMBIE_FIGURES.surfer, { backdrop: 'spawn', noNumber: true }),
} satisfies Record<string, Layout>;

const HERO_LAYOUTS = {
  walker: spawn(HERO_FIGURES.walker),
  brute: spawn(HERO_FIGURES.brute),
  runner: spawn(HERO_FIGURES.runner),
  zombieHero: { ...spawn(HERO_FIGURES.zombieHero), backdrop: 'hero' },
  multiplication: ruled(HERO_FIGURES.multiplication, { rows: BARS }),
  // The Overdrive card prints the Brute.
  overdrive: ruled(HERO_FIGURES.brute, { rows: BARS }),
  hidden: { ...BUST, figure: HERO_FIGURES.hidden, backdrop: 'special' },
  hydra: spawn(COMMON_FIGURES.hydra),
  sentinel: ruled(COMMON_FIGURES.sentinel, { backdrop: 'spawn', rows: TABS }),
  surfer: ruled(HERO_FIGURES.surfer, { backdrop: 'spawn', noNumber: true }),
} satisfies Record<string, Layout>;

/** Each mode only draws its own enemies; the other mode's are mapped to the same role so the tables are total. */
const ENEMY_LAYOUT: Record<MarvelMode, Record<MarvelEnemy, Layout>> = {
  zombie: {
    trooper: ZOMBIE_LAYOUTS.trooper,
    guard: ZOMBIE_LAYOUTS.guard,
    specialist: ZOMBIE_LAYOUTS.specialist,
    marvelWalker: ZOMBIE_LAYOUTS.trooper,
    marvelBrute: ZOMBIE_LAYOUTS.guard,
    marvelRunner: ZOMBIE_LAYOUTS.specialist,
    hydraSoldier: ZOMBIE_LAYOUTS.hydra,
    sentinel: ZOMBIE_LAYOUTS.sentinel,
  },
  hero: {
    trooper: HERO_LAYOUTS.walker,
    guard: HERO_LAYOUTS.brute,
    specialist: HERO_LAYOUTS.runner,
    marvelWalker: HERO_LAYOUTS.walker,
    marvelBrute: HERO_LAYOUTS.brute,
    marvelRunner: HERO_LAYOUTS.runner,
    hydraSoldier: HERO_LAYOUTS.hydra,
    sentinel: HERO_LAYOUTS.sentinel,
  },
};
const HERO_CARD_LAYOUT: Record<MarvelMode, Layout> = { zombie: ZOMBIE_LAYOUTS.superHero, hero: HERO_LAYOUTS.zombieHero };
const SURFER_LAYOUT: Record<MarvelMode, Layout> = { zombie: ZOMBIE_LAYOUTS.surfer, hero: HERO_LAYOUTS.surfer };
const ACTION_LAYOUT: Record<MarvelAction, Layout> = {
  specialistAirdrop: ZOMBIE_LAYOUTS.airdrop,
  troopersOpenFire: ZOMBIE_LAYOUTS.openFire,
  multipleManMultiplication: HERO_LAYOUTS.multiplication,
  overdrive: HERO_LAYOUTS.overdrive,
};

function layoutOf(card: MarvelCard, mode: MarvelMode): Layout {
  switch (card.kind) {
    case 'marvelSpawn':
      return ENEMY_LAYOUT[mode][card.enemy];
    case 'marvelExtra':
      return card.enemy === 'superHero' || card.enemy === 'zombieHero' ? HERO_CARD_LAYOUT[mode] : ENEMY_LAYOUT[mode][card.enemy];
    case 'enemyHero':
      return HERO_CARD_LAYOUT[mode];
    case 'marvelAction':
      return ACTION_LAYOUT[card.action];
    case 'bystanderCall':
      return card.call === 'escorted' ? ZOMBIE_LAYOUTS.escorted : HERO_LAYOUTS.hidden;
    case 'silverSurfer':
      return SURFER_LAYOUT[mode];
  }
}

type Frame = Template & { rows?: RowSpec; backdrop: Backdrop; background: string; ink: string };

/** Rush and Extra Activation cards print the plain card's character higher, above a rule box. */
function frameOf(card: MarvelCard, layout: Layout): Frame {
  if (card.kind === 'marvelExtra') return { ...RULED, rows: BARS, backdrop: 'special', background: MARVEL_COLORS.extra.background, ink: MARVEL_COLORS.extra.text };
  if (card.kind === 'marvelSpawn' && card.rush) return { ...RULED, rows: layout.rows, backdrop: 'rush', background: MARVEL_COLORS.rush.background, ink: MARVEL_COLORS.rush.text };
  const maroon = layout.sidearm !== undefined || card.kind === 'marvelAction' || card.kind === 'bystanderCall' || card.kind === 'silverSurfer';
  return { ...layout, background: maroon ? MARVEL_COLORS.plateMaroon : MARVEL_COLORS.plateOrange, ink: MARVEL_COLORS.plateInk };
}

/** The character fills its box as far as its shape allows, centred, feet on the bottom edge. */
function standOn(box: Box, { aspect, reach = 1, shift = 0 }: Figure): Box {
  const boxWidth = box.width * DESIGN_WIDTH;
  const boxHeight = box.height * CARD_HEIGHT;
  const height = Math.min(boxHeight, (boxWidth * reach) / aspect);
  const width = height * aspect;
  return {
    left: box.left + shift + (boxWidth - width) / 2 / DESIGN_WIDTH,
    top: box.top + (boxHeight - height) / CARD_HEIGHT,
    width: width / DESIGN_WIDTH,
    height: height / CARD_HEIGHT,
  };
}

type RowLabel = { x?: number; text?: string };

/** The four labels in the order of `DANGER_LEVELS` (Blue first), or none when the card prints no level. */
function labelsOf(card: MarvelCard, t: Translate): RowLabel[] | undefined {
  const counted = (counts: readonly number[]) => counts.map((x) => ({ x }));
  switch (card.kind) {
    case 'marvelSpawn':
      return counted(card.counts);
    case 'enemyHero':
      return counted([1, 1, 1, 1]);
    case 'marvelExtra':
      return DANGER_LEVELS.map((level) => ({ text: level === 'blue' ? t('card.extraNobody') : t(`zombie.${card.enemy}.all`) }));
    case 'marvelAction':
      if (card.action === 'overdrive' && card.enemy) return DANGER_LEVELS.map(() => ({ text: t(`zombie.${card.enemy as MarvelEnemy}.all`) }));
      if (card.action === 'multipleManMultiplication' && card.counts && card.enemy) {
        const enemy = card.enemy;
        return card.counts.map((n) => ({ text: `${n} ${t(`zombie.${enemy}.${n === 1 ? 'one' : 'other'}`)}` }));
      }
      return card.counts ? counted(card.counts) : undefined;
    case 'bystanderCall':
      return card.counts ? counted(card.counts) : undefined;
    case 'silverSurfer':
      return undefined;
  }
}

/** Largest size (in design px) at which the text wraps within the box; `fits` is false when even the smallest overflows. */
export function fitFont(text: string, box: { width: number; height: number }, limits: { max: number; min: number; line: number; lines?: number }, em: number): { size: number; fits: boolean; lines: number } {
  // A hyphenated compound ("Spezialisten-Abwurf") may break after its hyphen.
  const words = text.match(/\S+?-(?=\S)|\S+/g) ?? [];
  for (let size = limits.max; size >= limits.min; size -= 0.5) {
    const perLine = Math.floor(box.width / (em * size));
    if (words.some((word) => word.length > perLine)) continue;
    let lines = 1;
    let used = 0;
    words.forEach((word, index) => {
      const next = used === 0 ? word.length : used + (words[index - 1].endsWith('-') ? 0 : 1) + word.length;
      if (next > perLine) {
        lines += 1;
        used = word.length;
      } else used = next;
    });
    if (lines <= (limits.lines ?? Infinity) && lines * size * limits.line <= box.height) return { size, fits: true, lines };
  }
  return { size: limits.min, fits: false, lines: Infinity };
}

const ruleSpace = (rule: Box) => ({ width: rule.width * DESIGN_WIDTH - 2 * BOX_PADDING, height: rule.height * CARD_HEIGHT - 2 * BOX_PADDING });

/** Whether the card prints a rule box: only then can its rule go on the back. */
export const marvelHasRuleBox = (card: MarvelCard): boolean => !!frameOf(card, layoutOf(card, marvelModeOf(card))).rule;

const place = (box: Box) => ({ position: 'absolute' as const, left: `${box.left * 100}%`, top: `${box.top * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` });

export function MarvelFace({ card, danger, text, scale, reader, ruleOnBack, zoomButton }: {
  card: MarvelCard;
  danger: DangerLevel;
  text: { title: string; footer?: string };
  scale: number;
  reader: object;
  /** The rule is longer than two lines: it goes on the back, like in every universe (`cardHasBack`). */
  ruleOnBack: boolean;
  /** The enlarge button sits in the bottom-left corner: the title plate moves right of it. */
  zoomButton?: boolean;
}) {
  const { t, language, cardDisplay } = useApp();
  const mode = marvelModeOf(card);
  const fonts = marvelFonts(language, mode);
  const cyrillic = fonts.title === 'Play-Bold';
  const layout = layoutOf(card, mode);
  const frame = frameOf(card, layout);
  const labels = labelsOf(card, t);
  const palette = MARVEL_COLORS[mode];
  const number = !layout.noNumber && /\d{3}$/.test(card.id) ? `#${card.id.slice(-3)}` : '';
  const footer = text.footer;
  const overflowing = ruleOnBack;
  const inset = { left: PLATE_INSET[mode].left * frame.plate.width * DESIGN_WIDTH, right: PLATE_INSET[mode].right * frame.plate.width * DESIGN_WIDTH };

  // The text stays where the enlarged card has it: the enlarge button sits over the plate's left end.
  const ruleText = (() => {
    if (!frame.rule || !footer || overflowing) return undefined;
    const em = cyrillic ? RULE_EM.cyrillic : RULE_EM.latin;
    const { size, lines } = fitFont(footer, ruleSpace(frame.rule), RULE_FIT, em);
    return { size, lines };
  })();

  // The rule box shrinks to its text from the bottom of the card, the plate sits on it; without a rule on the front, the plate goes down.
  const ruleBox: Box | undefined = frame.rule && ruleText && (() => {
    const height = Math.min(frame.rule.height, (ruleText.lines * ruleText.size * RULE_FIT.line + 2 * BOX_PADDING) / CARD_HEIGHT);
    return { ...frame.rule, top: frame.rule.top + frame.rule.height - height, height };
  })();
  const stacked: Box = ruleBox ? { ...frame.plate, top: ruleBox.top - PLATE_GAP - frame.plate.height } : frame.rule ? { ...frame.plate, top: STANDING.plate.top } : frame.plate;
  const shifted: Box = zoomButton ? { ...stacked, left: Math.max(stacked.left, ZOOM_CLEARANCE / (DESIGN_WIDTH * scale)) } : stacked;
  // Pushed right, the plate reaches over the card number: it goes up to clear it.
  const overNumber = number !== '' && shifted.left + shifted.width > NUMBER_BOX.left && shifted.top + shifted.height > NUMBER_BOX.top - PLATE_GAP;
  const plateBox: Box = overNumber ? { ...shifted, top: NUMBER_BOX.top - PLATE_GAP - shifted.height } : shifted;

  const picture = standOn(frame.picture, layout.figure);
  if (card.kind === 'bystanderCall') {
    // The scan ends at the title plate, whose position varies with the translated rule.
    const bottom = plateBox.top + 0.02;
    const height = Math.min(picture.height, bottom - 0.025);
    picture.width *= height / picture.height;
    picture.height = height;
    picture.top = bottom - height;
    picture.left = (card.call === 'escorted' ? 0.36 : 0.37) - picture.width / 2;
  }
  // The Sidearm plate and its profile below it stand where a lone count tab would.
  const sidearmBox = layout.sidearm && centredOn({ ...layout.sidearm, height: layout.sidearm.height + SIDEARM_PROFILE_HEIGHT }, loneTabCentre(ruleBox?.top));

  const plateText = (() => {
    const pad = inset.left;
    const width = plateBox.width * DESIGN_WIDTH - 2 * BOX_PADDING - pad - inset.right;
    const em = cyrillic ? TITLE_EM.cyrillic : TITLE_EM[mode];
    const box = { width, height: plateBox.height * CARD_HEIGHT - 2 * BOX_PADDING };
    // One line as long as it stays large enough, like the printed plates; only a longer title takes two.
    const single = fitFont(text.title.toUpperCase(), box, { ...TITLE_FIT, lines: 1 }, em);
    const { size } = single.fits && single.size >= TITLE_ONE_LINE_MIN ? single : fitFont(text.title.toUpperCase(), box, TITLE_FIT, em);
    return { pad, size };
  })();

  return (
    <View style={[styles.face, { backgroundColor: palette.sky, borderRadius: 12 * scale }]} {...reader}>
      <Image source={BACKDROPS[mode][frame.backdrop]} style={styles.fill} resizeMode="stretch" />
      <Image source={layout.figure.source} style={place(picture)} resizeMode="stretch" />
      {number !== '' && (
        <View style={place(NUMBER_BOX)}>
          <Image source={NUMBER_TAG} style={styles.fill} resizeMode="stretch" />
          <View style={styles.content}>
            <Text style={[styles.numberText, { fontFamily: fonts.count, fontSize: NUMBER_SIZE * scale }]}>{number}</Text>
          </View>
        </View>
      )}
      {frame.rows && labels && <Rows spec={frame.rows} labels={labels} danger={danger} single={cardDisplay === 'current'} floor={ruleBox?.top} scale={scale} font={fonts.count} />}
      {sidearmBox && <SidearmWeapon box={sidearmBox} plateShare={SIDEARM_PLATE_HEIGHT / (SIDEARM_PLATE_HEIGHT + SIDEARM_PROFILE_HEIGHT)} scale={scale} fonts={fonts} label={t('card.sidearm')} />}
      <Part
        part={PARTS[mode]}
        color={frame.background}
        box={plateBox}
        style={{ paddingLeft: (BOX_PADDING + plateText.pad) * scale, paddingRight: (BOX_PADDING + inset.right) * scale }}
      >
        <Text
          style={[styles.plateText, { color: frame.ink, fontFamily: fonts.title, fontSize: plateText.size * scale, lineHeight: plateText.size * TITLE_FIT.line * scale }]}
          numberOfLines={TITLE_FIT.lines}
        >
          {text.title.toUpperCase()}
        </Text>
      </Part>
      {ruleBox && ruleText && (
        <View style={place(ruleBox)}>
          <Image source={RULE_BOX} style={styles.fill} resizeMode="stretch" />
          <View style={[styles.content, { padding: BOX_PADDING * scale, }]}>
            <Text style={[styles.ruleText, { fontFamily: fonts.text, fontSize: ruleText.size * scale, lineHeight: ruleText.size * RULE_FIT.line * scale }]}>{footer}</Text>
          </View>
        </View>
      )}
      {overflowing && (
        <View style={[styles.info, { top: 6 * scale, left: 6 * scale, width: 20 * scale, height: 20 * scale, borderRadius: 10 * scale, borderWidth: 1.5 * scale }]}>
          <Text style={[styles.infoText, { fontSize: 12 * scale, lineHeight: 14 * scale }]}>i</Text>
        </View>
      )}
    </View>
  );
}

/** A tintable part: its shape in `color`, its outline over it, then `veil` (a darker shade) and the content. */
function Part(props: { part: { fill: ImageSourcePropType; edge: ImageSourcePropType }; color: string; box: Box; veil?: string; style?: ViewStyle; children?: ReactNode }) {
  return (
    <View pointerEvents="none" style={place(props.box)}>
      <Image source={props.part.fill} style={[styles.fill, { tintColor: props.color }]} resizeMode="stretch" />
      <Image source={props.part.edge} style={styles.fill} resizeMode="stretch" />
      {props.veil && <Image source={props.part.fill} style={[styles.fill, { tintColor: props.veil }]} resizeMode="stretch" />}
      <View style={[styles.content, props.style]}>{props.children}</View>
    </View>
  );
}

/** The Sidearm Attack the Troopers perform, as printed under its plate: Range, Dice, Accuracy. */
export const SIDEARM = { range: '0-1', dice: '1', accuracy: '5+' } as const;

/** The Sidearm plate with its profile below, set in from the plate's slanted left end, filling `box`. */
function SidearmWeapon({ box, plateShare, scale, fonts, label }: { box: Box; plateShare: number; scale: number; fonts: MarvelFonts; label: string }) {
  const indent = SIDEARM_PROFILE_INDENT / SIDEARM_WIDTH;
  return (
    <View pointerEvents="none" style={place(box)}>
      <SidearmProfile box={{ left: indent, top: plateShare, width: 1 - indent, height: 1 - plateShare }} scale={scale} font={fonts.count} />
      <Part part={PARTS.bar} color={MARVEL_COLORS.sidearm} box={{ left: 0, top: 0, width: 1, height: plateShare }}>
        <Text style={[styles.sidearmText, { fontFamily: fonts.count, fontSize: 19 * scale }]} numberOfLines={1}>
          {label.toUpperCase()}
        </Text>
      </Part>
    </View>
  );
}

/** The Troopers' Sidearm as on the front, for the back of "Troopers Open Fire!" under its rule. */
export function MarvelSidearmReminder({ scale }: { scale: number }) {
  const { t, language } = useApp();
  const height = (SIDEARM_PLATE_HEIGHT + SIDEARM_PROFILE_HEIGHT) * CARD_HEIGHT * scale;
  return (
    <View style={{ width: SIDEARM_WIDTH * DESIGN_WIDTH * scale, height, alignSelf: 'center', marginTop: 8 * scale }}>
      <SidearmWeapon box={{ left: 0, top: 0, width: 1, height: 1 }} plateShare={SIDEARM_PLATE_HEIGHT / (SIDEARM_PLATE_HEIGHT + SIDEARM_PROFILE_HEIGHT)} scale={scale} fonts={marvelFonts(language, 'zombie')} label={t('card.sidearm')} />
    </View>
  );
}

/** Range, Dice and Accuracy in a light panel, each value after its printed icon. */
function SidearmProfile({ box, scale, font }: { box: Box; scale: number; font: string }) {
  const icon = { width: SIDEARM_ICON * scale, height: SIDEARM_ICON * scale };
  // As printed: each value under its icon, a rule between the values.
  const stat = (source: ImageSourcePropType, value: string, first?: boolean) => (
    <View style={[styles.sidearmStat, !first && { borderLeftWidth: 1.5 * scale }]}>
      <Image source={source} style={icon} />
      <Text style={[styles.sidearmValue, { fontFamily: font, fontSize: SIDEARM_VALUE_SIZE * scale, lineHeight: SIDEARM_VALUE_SIZE * 1.1 * scale }]}>{value}</Text>
    </View>
  );
  return (
    <View pointerEvents="none" style={place(box)}>
      <Image source={WEAPON.panel} style={styles.fill} resizeMode="stretch" />
      <View style={[styles.sidearmProfile, { paddingHorizontal: 4 * scale }]}>
        <Image source={WEAPON.ranged} style={{ width: SIDEARM_TYPE_ICON * scale, height: SIDEARM_TYPE_ICON * scale, marginRight: 2 * scale }} />
        {stat(WEAPON.range, SIDEARM.range, true)}
        {stat(WEAPON.dice, SIDEARM.dice)}
        {stat(WEAPON.accuracy, SIDEARM.accuracy)}
      </View>
    </View>
  );
}

/** The count tab shown alone: as far from the bottom as the column's centre is from the top, raised by half its height, above any rule box (`floor`). */
function loneTab(floor = 1): Box {
  const height = TABS.height * SINGLE_ROW_SCALE;
  const centred = (TABS.top + (TABS.top + 3 * TABS.pitch + TABS.height)) / 2 - height / 2;
  const top = Math.min(1 - centred - 1.5 * height, floor - PLATE_GAP - height);
  return { left: TABS.left, top, width: 1 - TABS.left, height };
}
const loneTabCentre = (floor?: number) => {
  const tab = loneTab(floor);
  return tab.top + tab.height / 2;
};
const centredOn = (box: Box, centre: number): Box => ({ ...box, top: centre - box.height / 2 });

function Rows(props: { spec: RowSpec; labels: RowLabel[]; danger: DangerLevel; single: boolean; floor?: number; scale: number; font: string }) {
  const { spec, labels, scale } = props;
  const widthOf = (left: number) => 1 - left;
  const labelOf = (level: DangerLevel) => labels[DANGER_LEVELS.indexOf(level)];
  const size = (box: Box, label: RowLabel[]) => {
    const heightDu = box.height * CARD_HEIGHT;
    const widthDu = box.width * DESIGN_WIDTH - 2 * BOX_PADDING;
    if (spec.kind === 'tab') {
      const digits = Math.max(...label.map((l) => String(l.x).length));
      return Math.min(heightDu * 0.62, (widthDu * 0.8) / (0.35 + 0.5 * digits));
    }
    const longest = label.reduce((a, l) => ((l.text?.length ?? 0) > a.length ? (l.text as string) : a), '');
    return fitFont(longest.toUpperCase(), { width: widthDu, height: heightDu }, { max: heightDu * BAR_TEXT_MAX, min: 7, line: 1, lines: 1 }, 0.5).size;
  };
  const row = (level: DangerLevel, box: Box, fontSize: number, veiled?: boolean) => {
    const label = labelOf(level);
    return (
      <Part key={level} part={PARTS[spec.kind]} color={MARVEL_COLORS.levels[level]} box={box} veil={veiled ? MARVEL_COLORS.tabShade : undefined}>
        <Text style={[styles.rowText, { fontFamily: props.font, fontSize: fontSize * scale, lineHeight: fontSize * (label.x !== undefined ? 1.1 : BAR_LINE) * scale }]} numberOfLines={1}>
          {label.x !== undefined ? (
            <>
              <Text style={{ fontSize: fontSize * 0.7 * scale }}>x</Text>
              {label.x}
            </>
          ) : (
            (label.text ?? '').toUpperCase()
          )}
        </Text>
      </Part>
    );
  };

  if (props.single) {
    // A lone bar stands level with where a lone count tab would.
    const lone: Box = { left: spec.left, top: 0, width: widthOf(spec.left), height: spec.height * SINGLE_ROW_SCALE };
    const box = spec.kind === 'tab' ? loneTab(props.floor) : centredOn(lone, loneTabCentre(props.floor));
    const own = size(box, [labelOf(props.danger)]);
    // A bar meets the card's longest line halfway, so a short "No one" does not outgrow "All Hydra Soldiers" too much.
    const fontSize = spec.kind === 'bar' ? (own + size(box, labels)) / 2 : own;
    return row(props.danger, box, fontSize * 1.1);
  }

  const boxes = PRINTED_LEVELS.map((_, index): Box => ({ left: spec.left, top: spec.top + index * spec.pitch, width: widthOf(spec.left), height: spec.height }));
  const fontSize = size(boxes[0], labels);
  const currentIndex = PRINTED_LEVELS.indexOf(props.danger);
  const base = boxes[currentIndex];
  const grown: Box = { left: base.left - CURRENT_ROW.left, top: base.top - CURRENT_ROW.grow, width: base.width + CURRENT_ROW.left, height: base.height + 2 * CURRENT_ROW.grow };
  return (
    <>
      {PRINTED_LEVELS.map((level, index) => (index === currentIndex ? null : row(level, boxes[index], fontSize, true)))}
      {row(props.danger, grown, fontSize * 1.1)}
    </>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  numberText: { color: MARVEL_COLORS.tabInk, opacity: 0.8, fontWeight: 'normal' },
  content: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  rowText: { color: MARVEL_COLORS.tabInk, fontWeight: 'normal', textAlign: 'center', includeFontPadding: false },
  plateText: { width: '100%', fontWeight: 'normal', textAlign: 'center', includeFontPadding: false },
  ruleText: { color: MARVEL_COLORS.ruleInk, textAlign: 'center', fontWeight: 'normal', includeFontPadding: false },
  sidearmText: { color: MARVEL_COLORS.plateInk, fontWeight: 'normal', includeFontPadding: false },
  sidearmProfile: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center' },
  sidearmStat: { flex: 1, alignItems: 'center', justifyContent: 'center', borderColor: MARVEL_COLORS.ruleInk },
  sidearmValue: { color: MARVEL_COLORS.ruleInk, fontWeight: 'normal', includeFontPadding: false },
  info: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: CARD_COLORS.ink, borderColor: MARVEL_COLORS.tabInk },
  infoText: { color: MARVEL_COLORS.tabInk, fontWeight: '900', fontStyle: 'italic' },
});
