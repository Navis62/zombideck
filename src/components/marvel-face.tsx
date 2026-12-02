import { Image, type ImageSourcePropType, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { type MarvelMode, marvelModeOf } from '@/data/marvel';
import { DANGER_LEVELS } from '@/game/engine';
import { useApp } from '@/game/store';
import type { DangerLevel, MarvelAction, MarvelCard, MarvelEnemy } from '@/game/types';
import type { Translate } from '@/i18n/translations';
import { CARD_COLORS, MARVEL_COLORS, marvelFonts } from '@/theme';

/**
 * The printed scan is the card's picture: its count tabs, title plate, rule box and number are still on it, so each one
 * is covered by a part drawn here in the player's language, at the place the scan prints it (shares of the card).
 */
type Box = { left: number; top: number; width: number; height: number };
type RowSpec = { kind: 'tab' | 'bar'; left: number; top: number; pitch: number; height: number };
type Layout = {
  source: ImageSourcePropType;
  rows?: RowSpec;
  plate: Box;
  rule?: Box;
  /** The art window of the Silver Surfer cards: the scan is not a whole card. */
  window?: true;
  sidearm?: Box;
  noNumber?: true;
};

const DESIGN_WIDTH = 230;
const CARD_RATIO = 88 / 63;
const CARD_HEIGHT = DESIGN_WIDTH * CARD_RATIO;
const PRINTED_LEVELS = [...DANGER_LEVELS].reverse();

const ROWS_BLEED = 0.01;
const SINGLE_ROW_SCALE = 1.75;
const CURRENT_ROW = { grow: 0.012, left: 0.035 };
const BORDER = 2;
const BOX_PADDING = 5;
const WINDOW_HEIGHT = 0.66;
const WINDOW_RATIO = 484 / 528;
/** The enlarge button (zoom-button.tsx: 30 px + 6 px inset, plus a margin) covers the bottom-left corner in screen px. */
const ZOOM_CLEARANCE = 40;
const NUMBER_BOX: Box = { left: 0.78, top: 0.9, width: 0.22, height: 0.1 };
const NUMBER_SIZE = 9;

/** Letter width as a share of the font size, measured in the browser on capitals (titles) and mixed case (rules); the widest face stands for every language when a rule is told to go on the back. */
const TITLE_EM = { zombie: 0.47, hero: 0.52, cyrillic: 0.68 };
const RULE_EM = { latin: 0.42, cyrillic: 0.58 };
const TITLE_FIT = { max: 22, min: 9, line: 1.02, lines: 2 };
const RULE_FIT = { max: 12, min: 8, line: 1.12 };

const ZOMBIE_ART = {
  trooper: require('../../assets/marvel/zombie-mode/trooper.jpg'),
  guard: require('../../assets/marvel/zombie-mode/guard.jpg'),
  specialist: require('../../assets/marvel/zombie-mode/specialist.jpg'),
  superHero: require('../../assets/marvel/zombie-mode/super-hero.jpg'),
  airdrop: require('../../assets/marvel/zombie-mode/specialist-airdrop.jpg'),
  openFire: require('../../assets/marvel/zombie-mode/troopers-open-fire.jpg'),
  escorted: require('../../assets/marvel/zombie-mode/escorted-bystander.jpg'),
  hydra: require('../../assets/marvel/zombie-mode/hydra-soldier.jpg'),
  sentinel: require('../../assets/marvel/zombie-mode/sentinel.jpg'),
  surfer: require('../../assets/marvel/zombie-mode/silver-surfer.jpg'),
};
const HERO_ART = {
  walker: require('../../assets/marvel/hero-mode/walker.jpg'),
  brute: require('../../assets/marvel/hero-mode/brute.jpg'),
  runner: require('../../assets/marvel/hero-mode/runner.jpg'),
  zombieHero: require('../../assets/marvel/hero-mode/zombie-hero.jpg'),
  multiplication: require('../../assets/marvel/hero-mode/multiple-man-multiplication.jpg'),
  overdrive: require('../../assets/marvel/hero-mode/overdrive.jpg'),
  hidden: require('../../assets/marvel/hero-mode/hidden-bystander.jpg'),
  hydra: require('../../assets/marvel/hero-mode/hydra-soldier.jpg'),
  sentinel: require('../../assets/marvel/hero-mode/sentinel.jpg'),
  surfer: require('../../assets/marvel/hero-mode/silver-surfer.jpg'),
};

const ZOMBIE_TABS: RowSpec = { kind: 'tab', left: 0.705, top: 0.035, pitch: 0.15, height: 0.148 };
const HERO_TABS: RowSpec = { kind: 'tab', left: 0.705, top: 0.04, pitch: 0.15, height: 0.148 };
const ZOMBIE_PLATE: Box = { left: 0.13, top: 0.83, width: 0.51, height: 0.125 };
const HERO_PLATE: Box = { left: 0.155, top: 0.845, width: 0.46, height: 0.135 };

const ZOMBIE_LAYOUTS: Record<keyof typeof ZOMBIE_ART, Layout> = {
  trooper: { source: ZOMBIE_ART.trooper, rows: ZOMBIE_TABS, plate: ZOMBIE_PLATE },
  guard: { source: ZOMBIE_ART.guard, rows: ZOMBIE_TABS, plate: ZOMBIE_PLATE },
  specialist: { source: ZOMBIE_ART.specialist, rows: ZOMBIE_TABS, plate: ZOMBIE_PLATE },
  superHero: { source: ZOMBIE_ART.superHero, rows: ZOMBIE_TABS, plate: ZOMBIE_PLATE },
  airdrop: {
    source: ZOMBIE_ART.airdrop,
    rows: { ...ZOMBIE_TABS, left: 0.71 },
    plate: { left: 0.12, top: 0.545, width: 0.54, height: 0.17 },
    rule: { left: 0.05, top: 0.715, width: 0.7, height: 0.275 },
  },
  openFire: {
    source: ZOMBIE_ART.openFire,
    plate: { left: 0.155, top: 0.62, width: 0.48, height: 0.175 },
    rule: { left: 0.05, top: 0.795, width: 0.73, height: 0.19 },
    sidearm: { left: 0.315, top: 0.325, width: 0.685, height: 0.105 },
  },
  escorted: {
    source: ZOMBIE_ART.escorted,
    rows: { kind: 'tab', left: 0.715, top: 0.24, pitch: 0.152, height: 0.135 },
    plate: { left: 0.12, top: 0.745, width: 0.57, height: 0.175 },
    rule: { left: 0.04, top: 0.918, width: 0.72, height: 0.072 },
  },
  hydra: {
    source: ZOMBIE_ART.hydra,
    rows: { kind: 'tab', left: 0.715, top: 0.05, pitch: 0.15, height: 0.145 },
    plate: { left: 0.17, top: 0.785, width: 0.49, height: 0.18 },
  },
  sentinel: {
    source: ZOMBIE_ART.sentinel,
    rows: { kind: 'tab', left: 0.7, top: 0.025, pitch: 0.152, height: 0.15 },
    plate: { left: 0.13, top: 0.54, width: 0.5, height: 0.115 },
    rule: { left: 0.03, top: 0.655, width: 0.72, height: 0.335 },
  },
  surfer: {
    source: ZOMBIE_ART.surfer,
    window: true,
    plate: { left: 0.1, top: 0.585, width: 0.62, height: 0.13 },
    rule: { left: 0.05, top: 0.72, width: 0.9, height: 0.26 },
    noNumber: true,
  },
};

const HERO_LAYOUTS: Record<keyof typeof HERO_ART, Layout> = {
  walker: { source: HERO_ART.walker, rows: HERO_TABS, plate: HERO_PLATE },
  brute: { source: HERO_ART.brute, rows: HERO_TABS, plate: HERO_PLATE },
  runner: { source: HERO_ART.runner, rows: HERO_TABS, plate: HERO_PLATE },
  zombieHero: { source: HERO_ART.zombieHero, rows: HERO_TABS, plate: HERO_PLATE },
  multiplication: {
    source: HERO_ART.multiplication,
    rows: { kind: 'bar', left: 0.495, top: 0.27, pitch: 0.096, height: 0.085 },
    plate: { left: 0.035, top: 0.67, width: 0.7, height: 0.175 },
    rule: { left: 0.03, top: 0.845, width: 0.72, height: 0.14 },
  },
  overdrive: {
    source: HERO_ART.overdrive,
    rows: { kind: 'bar', left: 0.49, top: 0.25, pitch: 0.094, height: 0.085 },
    plate: { left: 0.12, top: 0.635, width: 0.54, height: 0.11 },
    rule: { left: 0.05, top: 0.745, width: 0.7, height: 0.24 },
  },
  hidden: {
    source: HERO_ART.hidden,
    plate: { left: 0.11, top: 0.35, width: 0.57, height: 0.15 },
    rule: { left: 0.04, top: 0.5, width: 0.68, height: 0.475 },
  },
  hydra: {
    source: HERO_ART.hydra,
    rows: HERO_TABS,
    plate: { left: 0.17, top: 0.775, width: 0.47, height: 0.17 },
  },
  sentinel: {
    source: HERO_ART.sentinel,
    rows: { kind: 'tab', left: 0.71, top: 0.04, pitch: 0.15, height: 0.145 },
    plate: { left: 0.11, top: 0.535, width: 0.54, height: 0.105 },
    rule: { left: 0.055, top: 0.64, width: 0.67, height: 0.335 },
  },
  surfer: {
    source: HERO_ART.surfer,
    window: true,
    plate: { left: 0.1, top: 0.585, width: 0.62, height: 0.13 },
    rule: { left: 0.05, top: 0.72, width: 0.9, height: 0.26 },
    noNumber: true,
  },
};

/** A Rush or Extra Activation card reuses the scan of its type: the plate moves up and a rule box covers the printed plate. */
const RAISED_PLATE: Box = { left: 0.12, top: 0.71, width: 0.56, height: 0.14 };
const RAISED_RULE: Box = { left: 0.05, top: 0.845, width: 0.7, height: 0.14 };
/** The Extra Activation bars run wider than the count tabs they cover. */
const EXTRA_ROWS: Record<MarvelMode, RowSpec> = {
  zombie: { ...ZOMBIE_TABS, kind: 'bar', left: 0.42, height: 0.13 },
  hero: { ...HERO_TABS, kind: 'bar', left: 0.42, height: 0.13 },
};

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

type Frame = { plate: Box; rule?: Box; background: string; ink: string };

function frameOf(card: MarvelCard, layout: Layout): Frame {
  if (card.kind === 'marvelExtra') return { plate: RAISED_PLATE, rule: RAISED_RULE, background: MARVEL_COLORS.extra.background, ink: MARVEL_COLORS.extra.text };
  if (card.kind === 'marvelSpawn' && card.rush) return { plate: RAISED_PLATE, rule: RAISED_RULE, background: MARVEL_COLORS.rush.background, ink: MARVEL_COLORS.rush.text };
  const maroon = layout.sidearm !== undefined || card.kind === 'marvelAction' || card.kind === 'bystanderCall' || card.kind === 'silverSurfer';
  return { plate: layout.plate, rule: layout.rule, background: maroon ? MARVEL_COLORS.plateMaroon : MARVEL_COLORS.plateOrange, ink: MARVEL_COLORS.plateInk };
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
function fitFont(text: string, box: { width: number; height: number }, limits: { max: number; min: number; line: number; lines?: number }, em: number): { size: number; fits: boolean } {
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
    if (lines <= (limits.lines ?? Infinity) && lines * size * limits.line <= box.height) return { size, fits: true };
  }
  return { size: limits.min, fits: false };
}

const ruleSpace = (rule: Box) => ({ width: rule.width * DESIGN_WIDTH - 2 * BOX_PADDING, height: rule.height * CARD_HEIGHT - 2 * BOX_PADDING });

/** True when the rule is too long for the box printed on the scan: it goes on the back, whatever the language (the widest letters stand for all). */
export function marvelRuleOnBack(card: MarvelCard, footer: string | undefined): boolean {
  const rule = footer ? frameOf(card, layoutOf(card, marvelModeOf(card))).rule : undefined;
  return !!rule && !fitFont(footer as string, ruleSpace(rule), RULE_FIT, RULE_EM.cyrillic).fits;
}

const place = (box: Box): ViewStyle => ({ position: 'absolute', left: `${box.left * 100}%`, top: `${box.top * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` });

export function MarvelFace({ card, danger, text, scale, reader, zoomButton }: {
  card: MarvelCard;
  danger: DangerLevel;
  text: { title: string; footer?: string };
  scale: number;
  reader: object;
  zoomButton?: boolean;
}) {
  const { t, language, cardDisplay } = useApp();
  const mode = marvelModeOf(card);
  const fonts = marvelFonts(language, mode);
  const cyrillic = fonts.title === 'Play-Bold';
  const layout = layoutOf(card, mode);
  const frame = frameOf(card, layout);
  const labels = labelsOf(card, t);
  const rows = card.kind === 'marvelExtra' ? EXTRA_ROWS[mode] : layout.rows;
  const palette = MARVEL_COLORS[mode];
  const number = !layout.noNumber && /\d{3}$/.test(card.id) ? `#${card.id.slice(-3)}` : '';
  const footer = text.footer;
  const overflowing = marvelRuleOnBack(card, footer);

  // A box at the bottom-left leaves room for the enlarge button.
  const clearOfZoom = (box: Box) => {
    const bottomGap = (1 - box.top - box.height) * CARD_HEIGHT * scale;
    return zoomButton && bottomGap < ZOOM_CLEARANCE ? Math.max(0, ZOOM_CLEARANCE - box.left * DESIGN_WIDTH * scale) / scale : 0;
  };

  const plateText = (() => {
    const pad = clearOfZoom(frame.plate);
    const width = frame.plate.width * DESIGN_WIDTH - 2 * BOX_PADDING - pad;
    const em = cyrillic ? TITLE_EM.cyrillic : TITLE_EM[mode];
    const { size } = fitFont(text.title.toUpperCase(), { width, height: frame.plate.height * CARD_HEIGHT - 2 * BOX_PADDING }, TITLE_FIT, em);
    return { pad, size };
  })();

  const ruleText = (() => {
    if (!frame.rule || !footer || overflowing) return undefined;
    const pad = clearOfZoom(frame.rule);
    const space = ruleSpace(frame.rule);
    const { size } = fitFont(footer, { width: space.width - pad, height: space.height }, RULE_FIT, cyrillic ? RULE_EM.cyrillic : RULE_EM.latin);
    return { pad, size };
  })();

  const picture = layout.window ? (
    <View style={[styles.window, { height: `${WINDOW_HEIGHT * 100}%` }]}>
      <Image source={layout.source} style={{ width: '100%', aspectRatio: WINDOW_RATIO }} resizeMode="stretch" />
    </View>
  ) : (
    <Image source={layout.source} style={styles.fill} resizeMode="stretch" />
  );

  return (
    <View style={[styles.face, { backgroundColor: palette.sky, borderRadius: 12 * scale }]} {...reader}>
      {picture}
      {number !== '' && (
        <View style={[place(NUMBER_BOX), styles.number]}>
          <Text style={[styles.numberText, { fontFamily: fonts.count, fontSize: NUMBER_SIZE * scale }]}>{number}</Text>
        </View>
      )}
      {rows && labels && (
        <Rows
          spec={rows}
          labels={labels}
          danger={danger}
          single={cardDisplay === 'current'}
          scale={scale}
          font={fonts.count}
        />
      )}
      {layout.sidearm && (
        <View style={[place(layout.sidearm), styles.sidearm, { borderWidth: BORDER * scale }]}>
          <Text style={[styles.sidearmText, { fontFamily: fonts.count, fontSize: 19 * scale }]} numberOfLines={1}>
            {t('card.sidearm').toUpperCase()}
          </Text>
        </View>
      )}
      <View
        style={[
          place(frame.plate),
          styles.plate,
          { backgroundColor: frame.background, borderWidth: BORDER * scale, paddingLeft: (BOX_PADDING + plateText.pad) * scale, paddingRight: BOX_PADDING * scale },
        ]}
      >
        <Text
          style={[styles.plateText, { color: frame.ink, fontFamily: fonts.title, fontSize: plateText.size * scale, lineHeight: plateText.size * TITLE_FIT.line * scale }]}
          numberOfLines={TITLE_FIT.lines}
        >
          {text.title.toUpperCase()}
        </Text>
      </View>
      {frame.rule && footer && ruleText && (
        <View style={[place(frame.rule), styles.rule, { borderWidth: 1.5 * scale, padding: BOX_PADDING * scale, paddingLeft: (BOX_PADDING + ruleText.pad) * scale }]}>
          <Text style={[styles.ruleText, { fontFamily: fonts.text, fontSize: ruleText.size * scale, lineHeight: ruleText.size * RULE_FIT.line * scale }]}>{footer}</Text>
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

function Rows(props: { spec: RowSpec; labels: RowLabel[]; danger: DangerLevel; single: boolean; scale: number; font: string }) {
  const { spec, labels, scale } = props;
  const widthOf = (left: number) => 1 - left;
  const bottom = spec.top + 3 * spec.pitch + spec.height + ROWS_BLEED;
  const top = spec.top - ROWS_BLEED;
  const levelAt = (index: number) => PRINTED_LEVELS[index];
  const labelOf = (level: DangerLevel) => labels[DANGER_LEVELS.indexOf(level)];
  const size = (box: Box, label: RowLabel[]) => {
    const heightDu = box.height * CARD_HEIGHT;
    const widthDu = box.width * DESIGN_WIDTH - 2 * BOX_PADDING;
    if (spec.kind === 'tab') {
      const digits = Math.max(...label.map((l) => String(l.x).length));
      return Math.min(heightDu * 0.72, (widthDu * 0.85) / (0.35 + 0.5 * digits));
    }
    const longest = label.reduce((a, l) => ((l.text?.length ?? 0) > a.length ? (l.text as string) : a), '');
    return fitFont(longest.toUpperCase(), { width: widthDu, height: heightDu }, { max: heightDu * 0.62, min: 7, line: 1 }, 0.5).size;
  };
  const row = (level: DangerLevel, box: Box, fontSize: number, extra?: { current?: boolean; veiled?: boolean }) => {
    const label = labelOf(level);
    return (
      <View
        key={level}
        pointerEvents="none"
        style={[
          place(box),
          styles.row,
          {
            backgroundColor: MARVEL_COLORS.levels[level],
            borderWidth: BORDER * scale,
            borderColor: extra?.current ? MARVEL_COLORS.tabHighlight : MARVEL_COLORS.tabEdge,
            alignItems: 'center',
          },
        ]}
      >
        <Text style={[styles.rowText, { fontFamily: props.font, fontSize: fontSize * scale, lineHeight: fontSize * 1.1 * scale }]} numberOfLines={1}>
          {label.x !== undefined ? (
            <>
              <Text style={{ fontSize: fontSize * 0.7 * scale }}>x</Text>
              {label.x}
            </>
          ) : (
            (label.text ?? '').toUpperCase()
          )}
        </Text>
        {extra?.veiled && <View style={[StyleSheet.absoluteFill, { backgroundColor: MARVEL_COLORS.tabShade }]} />}
      </View>
    );
  };

  if (props.single) {
    const panel: Box = { left: spec.left - ROWS_BLEED, top, width: widthOf(spec.left - ROWS_BLEED), height: bottom - top };
    const height = spec.height * SINGLE_ROW_SCALE;
    const box: Box = { left: spec.left, top: (top + bottom) / 2 - height / 2, width: widthOf(spec.left), height };
    return (
      <>
        <View pointerEvents="none" style={[place(panel), { backgroundColor: MARVEL_COLORS.band }]} />
        {row(props.danger, box, size(box, labels) * 1.1, { current: true })}
      </>
    );
  }

  const boxes = PRINTED_LEVELS.map((_, index): Box => ({ left: spec.left, top: spec.top + index * spec.pitch, width: widthOf(spec.left), height: spec.height }));
  const fontSize = size(boxes[0], labels);
  const currentIndex = PRINTED_LEVELS.indexOf(props.danger);
  return (
    <>
      {PRINTED_LEVELS.map((level, index) => (index === currentIndex ? null : row(level, boxes[index], fontSize, { veiled: true })))}
      {(() => {
        const base = boxes[currentIndex];
        const grown: Box = { left: base.left - CURRENT_ROW.left, top: base.top - CURRENT_ROW.grow, width: base.width + CURRENT_ROW.left, height: base.height + 2 * CURRENT_ROW.grow };
        return row(levelAt(currentIndex), grown, fontSize * 1.1, { current: true });
      })()}
    </>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  window: { position: 'absolute', top: 0, left: 0, width: '100%', overflow: 'hidden' },
  number: { backgroundColor: MARVEL_COLORS.band, justifyContent: 'center', alignItems: 'flex-end', paddingRight: '8%' },
  numberText: { color: MARVEL_COLORS.tabInk, opacity: 0.7, fontWeight: 'normal' },
  row: { justifyContent: 'center', overflow: 'hidden' },
  rowText: { color: MARVEL_COLORS.tabInk, fontWeight: 'normal', textAlign: 'center', includeFontPadding: false },
  plate: { borderColor: MARVEL_COLORS.plateEdge, justifyContent: 'center', alignItems: 'center' },
  plateText: { fontWeight: 'normal', textAlign: 'center', includeFontPadding: false },
  rule: { backgroundColor: MARVEL_COLORS.ruleBox, borderColor: MARVEL_COLORS.ruleBoxEdge, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  ruleText: { color: MARVEL_COLORS.ruleInk, textAlign: 'center', fontWeight: 'normal', includeFontPadding: false },
  sidearm: { backgroundColor: MARVEL_COLORS.sidearm, borderColor: MARVEL_COLORS.plateEdge, justifyContent: 'center', alignItems: 'center' },
  sidearmText: { color: MARVEL_COLORS.plateInk, fontWeight: 'normal', includeFontPadding: false },
  info: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: CARD_COLORS.ink, borderColor: MARVEL_COLORS.tabInk },
  infoText: { color: MARVEL_COLORS.tabInk, fontWeight: '900', fontStyle: 'italic' },
});
