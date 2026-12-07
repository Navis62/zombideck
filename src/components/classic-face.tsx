import { Image, type ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

import { fitFont } from '@/components/marvel-face';
import { CLASSIC_RUE_MORGUE } from '@/data/classic';
import { DANGER_LEVELS } from '@/game/engine';
import { useApp } from '@/game/store';
import type { ClassicActivated, ClassicBoss, ClassicCard, ClassicHeader, ClassicLevel, ClassicZombie, DangerLevel } from '@/game/types';
import type { Translate, TranslationKey } from '@/i18n/translations';
import { CARD_COLORS, CLASSIC_COLORS, classicFonts } from '@/theme';

/**
 * A 1st edition card drawn like the printed one: the blank printed face (grey sky, crowd and the ground of its box), the header line with
 * its symbol (cut from the cards) and the number, then one row per Danger Level, Red on top: the printed word on a
 * white label, the count and the zombie's silhouette (cut from the cards) on the colour of the level.
 * Boxes are shares of the card, measured on 320 x 440 scans.
 */
type Box = { left: number; top: number; width: number; height: number };

const DESIGN_WIDTH = 230;
const CARD_HEIGHT = (DESIGN_WIDTH * 88) / 63;
const PRINTED_LEVELS = [...DANGER_LEVELS].reverse();

/** Rows on the scans: first at y 100, every 76.4 px, 69 px tall; label from x 48, colour box from x 176 to 274. */
const ROWS = { top: 0.227, pitch: 0.1736, height: 0.157, left: 0.15, split: 0.55, right: 0.856 };
/** The current level alone: one larger row, centred where the four stand. */
const LONE_ROW = { height: 0.25, left: 0.05, split: 0.5, right: 0.95 };
const CURRENT_GROW = 0.012;
const HEADER = {
  symbol: { left: 0.02, top: 0.012, width: 0.34, height: 0.2 },
  beside: { left: 0.37, top: 0.04, width: 0.5, height: 0.17 },
  alone: { left: 0.1, top: 0.04, width: 0.72, height: 0.17 },
};
const NUMBER = { right: 0.035, top: 0.018, size: 13 };
/** The "i" telling the rule is on the back, in the corner facing the number. */
const INFO = { left: 0.035, top: 0.025, size: 20 };
/** Android slants the italic number without widening its box and clips inside the padding: a trailing no-break space makes room for the last glyph. */
const SLANT_SPACE = ' ';
/** About the width of that space as a share of the font size: the number stays where it was. */
const NUMBER_SLANT_ROOM = 0.25;
/** Anton capitals (and Play for Cyrillic) as a share of the font size, measured in the browser. */
const LETTER_EM = { latin: 0.45, cyrillic: 0.62 };
const HEADER_FIT = { max: 17, min: 7, line: 1.08, lines: 4 };
/** `minScale`: a word of wide letters ("WORSE") outgrows the LETTER_EM estimate and shrinks to fit instead of being cut. */
const WORD_FIT = { share: 0.6, line: 1.1, minScale: 0.5 };
const LINE_FIT = { max: 13, min: 6, line: 1.1, lines: 3 };
const COUNT_SHARE = 0.66;
/** Width of a figure of the count ("4x") as a share of its size, measured on the emulator. */
const COUNT_EM = 0.56;
/** A silhouette fills this share of its colour box's height, centred on the count, against the box's right edge; a wide one stops at FIGURE_WIDTH of the box and the count shrinks into what is left. A group (Extra Activation) fills the box. */
const FIGURE_HEIGHT = 0.92;
const FIGURE_WIDTH = 0.62;
const FIGURE_MARGIN = 2;
const PADDING = 4;

const symbol = (name: string): ImageSourcePropType => SYMBOL_FILES[name];
const SYMBOL_FILES: Record<string, ImageSourcePropType> = {
  sewer: require('../../assets/classic/icons/sewer.png'),
  toxic: require('../../assets/classic/icons/toxic.png'),
  berserker: require('../../assets/classic/icons/berserker.png'),
  skinner: require('../../assets/classic/icons/skinner.png'),
  blueBed: require('../../assets/classic/icons/blue-bed.png'),
  greenBed: require('../../assets/classic/icons/green-bed.png'),
  seeker: require('../../assets/classic/icons/seeker.png'),
  zombivor: require('../../assets/classic/icons/zombivor.png'),
  vip: require('../../assets/classic/icons/vip.png'),
  crowz: require('../../assets/classic/icons/crowz.png'),
};

/** The symbols beside the header line, first drawn first; the Skinner manhole prints the razor over the manhole. */
const HEADER_SYMBOLS: Record<ClassicHeader, readonly { source: ImageSourcePropType; box: Box }[]> = {
  kickButt: [],
  frag: [],
  sewer: [{ source: symbol('sewer'), box: { left: 0.1, top: 0.08, width: 0.9, height: 0.9 } }],
  toxic: [{ source: symbol('toxic'), box: FULL() }],
  berserker: [{ source: symbol('berserker'), box: FULL() }],
  skinner: [{ source: symbol('skinner'), box: FULL() }],
  skinnerManhole: [
    { source: symbol('sewer'), box: { left: 0.3, top: 0.3, width: 0.7, height: 0.7 } },
    { source: symbol('skinner'), box: { left: 0, top: 0, width: 0.72, height: 0.72 } },
  ],
  blueBed: [{ source: symbol('blueBed'), box: FULL() }],
  greenBed: [{ source: symbol('greenBed'), box: FULL() }],
  seeker: [{ source: symbol('seeker'), box: FULL() }],
  zombivor: [{ source: symbol('zombivor'), box: FULL() }],
  vip: [{ source: symbol('vip'), box: FULL() }],
  crowz: [{ source: symbol('crowz'), box: FULL() }],
  zuul: [],
  vinzClortho: [],
  gozer: [],
  stayPuft: [],
};
function FULL(): Box {
  return { left: 0, top: 0, width: 1, height: 1 };
}

type Figure = Exclude<ClassicZombie, ClassicBoss> | `all:${ClassicActivated}`;
/** Each silhouette with its width over height (a test checks it), to stand it on the right of its colour box. */
const FIGURES: Record<Figure, { source: ImageSourcePropType; ratio: number; width?: number }> = {
  walker: { source: require('../../assets/classic/zombies/walker.png'), ratio: 0.435 },
  runner: { source: require('../../assets/classic/zombies/runner.png'), ratio: 0.667 },
  fatty: { source: require('../../assets/classic/zombies/fatty.png'), ratio: 0.779 },
  abomination: { source: require('../../assets/classic/zombies/abomination.png'), ratio: 0.789 },
  toxicWalker: { source: require('../../assets/classic/zombies/toxic-walker.png'), ratio: 0.500 },
  toxicRunner: { source: require('../../assets/classic/zombies/toxic-runner.png'), ratio: 0.594 },
  toxicFatty: { source: require('../../assets/classic/zombies/toxic-fatty.png'), ratio: 0.732 },
  toxicAbomination: { source: require('../../assets/classic/zombies/toxic-abomination.png'), ratio: 0.805 },
  berserkerWalker: { source: require('../../assets/classic/zombies/berserker-walker.png'), ratio: 0.518 },
  berserkerRunner: { source: require('../../assets/classic/zombies/berserker-runner.png'), ratio: 0.633 },
  berserkerFatty: { source: require('../../assets/classic/zombies/berserker-fatty.png'), ratio: 0.721 },
  berserkerAbomination: { source: require('../../assets/classic/zombies/berserker-abomination.png'), ratio: 0.797 },
  skinnerWalker: { source: require('../../assets/classic/zombies/skinner-walker.png'), ratio: 0.490 },
  skinnerRunner: { source: require('../../assets/classic/zombies/skinner-runner.png'), ratio: 0.440 },
  skinnerFatty: { source: require('../../assets/classic/zombies/skinner-fatty.png'), ratio: 0.633 },
  skinnerAbomination: { source: require('../../assets/classic/zombies/skinner-abomination.png'), ratio: 0.878 },
  // Narrower than FIGURE_WIDTH: the long dog leaves the count room to stay large.
  dog: { source: require('../../assets/classic/zombies/dog.png'), ratio: 1.433, width: 0.52 },
  crawler: { source: require('../../assets/classic/zombies/crawler.png'), ratio: 0.805 },
  seeker: { source: require('../../assets/classic/zombies/seeker.png'), ratio: 0.594 },
  lostZombivor: { source: require('../../assets/classic/zombies/lost-zombivor.png'), ratio: 0.5 },
  vip: { source: require('../../assets/classic/zombies/vip.png'), ratio: 0.669 },
  crow: { source: require('../../assets/classic/zombies/crow.png'), ratio: 2.000 },
  'all:walker': { source: require('../../assets/classic/zombies/all-walkers.png'), ratio: 1.496 },
  'all:runner': { source: require('../../assets/classic/zombies/all-runners.png'), ratio: 1.478 },
  'all:fatty': { source: require('../../assets/classic/zombies/all-fatties.png'), ratio: 1.500 },
  'all:skinnerWalker': { source: require('../../assets/classic/zombies/all-skinner-walkers.png'), ratio: 1.506 },
  'all:skinnerRunner': { source: require('../../assets/classic/zombies/all-skinner-runners.png'), ratio: 1.402 },
  'all:skinnerFatty': { source: require('../../assets/classic/zombies/all-skinner-fatties.png'), ratio: 1.540 },
};

type LevelWord = 'aaaah' | 'uhOh' | 'worse' | 'bad' | 'phew' | 'no' | 'please' | 'argh' | 'oh';

/** The words printed on the labels, Blue first; a spawn of 0 at Blue usually reads "Phew!". */
function levelWords(card: Extract<ClassicCard, { kind: 'classicSpawn' }>): readonly LevelWord[] {
  switch (card.header) {
    case 'sewer':
    case 'skinnerManhole':
      return ['oh', 'argh', 'please', 'no'];
    case 'blueBed':
    case 'greenBed':
      return ['bad', 'worse', 'uhOh', 'no'];
    default:
      return [card.levels[0] === null ? 'phew' : 'bad', 'worse', 'uhOh', 'aaaah'];
  }
}

const SKINNER_ACTIVATED: ReadonlySet<ClassicActivated> = new Set(['skinnerWalker', 'skinnerRunner', 'skinnerFatty']);

/** What an Extra Activation card prints at a level: "All walkers 1 extra turn", "Still cool!" at Blue. */
function extraLine(zombie: ClassicActivated, level: DangerLevel, t: Translate): string {
  const skinner = SKINNER_ACTIVATED.has(zombie);
  if (level === 'blue') return t(skinner ? 'classic.noExtra' : 'classic.stillCool');
  return t(skinner ? 'classic.extraActivation' : 'classic.extraTurn', { zombies: t(`classic.all.${zombie}`) });
}

const zombieName = (level: NonNullable<ClassicLevel>, t: Translate) => t(`classic.zombie.${level.zombie}.${level.count === 1 ? 'one' : 'other'}` as TranslationKey);

/** The header line of a card, its title for a screen reader. */
export function classicTitle(card: ClassicCard, t: Translate): string {
  if (card.kind === 'classicSpawn') return t(`classic.header.${card.header}`);
  if (SKINNER_ACTIVATED.has(card.zombie)) return t('classic.header.skinnerExtra', { zombies: t(`classic.zombie.${card.zombie}.other`) });
  return t('classic.header.extra');
}

/** What the card spawns at `danger`, as a screen reader says it: "Red: 5 Walkers". */
export function classicSpoken(card: ClassicCard, danger: DangerLevel, t: Translate): string {
  const level = t(`danger.${danger}`);
  if (card.kind === 'classicExtra') return `${level}: ${extraLine(card.zombie, danger, t)}`;
  const spawn = card.levels[DANGER_LEVELS.indexOf(danger)];
  return `${level}: ${spawn ? `${spawn.count} ${zombieName(spawn, t)}` : '0'}`;
}

type Ground = 'red' | 'toxic' | 'berserker' | 'skinner' | 'seeker' | 'zombivor' | 'vip';

/** The blank face of the printed cards (red ground), recoloured for the other grounds. */
const FACES: Record<Ground, ImageSourcePropType> = {
  red: require('../../assets/classic/cards/face-red.jpg'),
  toxic: require('../../assets/classic/cards/face-toxic.jpg'),
  berserker: require('../../assets/classic/cards/face-berserker.jpg'),
  skinner: require('../../assets/classic/cards/face-skinner.jpg'),
  seeker: require('../../assets/classic/cards/face-seeker.jpg'),
  zombivor: require('../../assets/classic/cards/face-zombivor.jpg'),
  vip: require('../../assets/classic/cards/face-vip.jpg'),
};

function groundOf(card: ClassicCard): Ground {
  // Every Rue Morgue card is printed on the Skinner yellow, its Extra Activation and bed cards too.
  if (card.setId === CLASSIC_RUE_MORGUE) return 'skinner';
  if (card.kind === 'classicExtra') return 'red';
  switch (card.header) {
    case 'toxic':
    case 'berserker':
    case 'skinner':
    case 'seeker':
    case 'zombivor':
    case 'vip':
      return card.header;
    default:
      return 'red';
  }
}

type RowContent = { label: string; long: boolean; count?: number; figure?: Figure };

function rowsOf(card: ClassicCard, t: Translate): RowContent[] {
  if (card.kind === 'classicExtra') {
    return DANGER_LEVELS.map((level) => ({ label: extraLine(card.zombie, level, t), long: true, figure: level === 'blue' ? undefined : (`all:${card.zombie}` as const) }));
  }
  const words = levelWords(card);
  return card.levels.map((level, index) => ({ label: t(`classic.level.${words[index]}`), long: false, count: level?.count ?? 0, figure: level && !isBoss(level.zombie) ? level.zombie : undefined }));
}

/**
 * The Ghostbusters Abominations: their cards print the boss's picture (official art, shared with the Modern universe)
 * across the card under its name, and a column of four tabs against the right edge, "1x" on each.
 */
const BOSS_ART: Record<ClassicBoss, ImageSourcePropType> = {
  zuul: require('../../assets/modern/abominations/zuul-official.png'),
  vinzClortho: require('../../assets/modern/abominations/vinz-clortho-official.png'),
  gozer: require('../../assets/modern/abominations/gozer-official.png'),
  stayPuft: require('../../assets/modern/abominations/stay-puft-official.png'),
};
const isBoss = (zombie: ClassicZombie): zombie is ClassicBoss => zombie in BOSS_ART;
const bossOf = (card: ClassicCard): ClassicBoss | undefined => (card.kind === 'classicSpawn' && isBoss(card.header as ClassicZombie) ? (card.header as ClassicBoss) : undefined);
/** Picture and tabs measured on the Pack #1 and #2 card pictures: the tabs run off the right edge. */
const BOSS_LAYOUT = { art: { left: 0, top: 0.13, width: 0.8, height: 0.87 }, tabs: { left: 0.74, right: 1 }, lone: { height: 0.25 } };
const STAY_PUFT_RATIO = 0.914;
const STAY_PUFT_WIDTH = 0.96;
const STAY_PUFT_HEIGHT = (STAY_PUFT_WIDTH * DESIGN_WIDTH) / STAY_PUFT_RATIO / CARD_HEIGHT;
/** Wider than tall, Stay Puft would fit the art box by its width and float in it: enlarged, its cut legs stand on the bottom edge, a hand under the tabs. */
const BOSS_ART_BOX: Partial<Record<ClassicBoss, Box>> = {
  stayPuft: { left: 0, top: 1 - STAY_PUFT_HEIGHT, width: STAY_PUFT_WIDTH, height: STAY_PUFT_HEIGHT },
};

/** The rule of the Abomination a card spawns, from the Ghostbusters packs' rulebook (on the back of the card). */
export function classicRule(card: ClassicCard, t: Translate): string | undefined {
  const boss = bossOf(card);
  return boss && t(`classic.rule.${boss}`);
}

const place = (box: Box) => ({ position: 'absolute' as const, left: `${box.left * 100}%`, top: `${box.top * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` });

export function ClassicFace({ card, danger, title, scale, reader, ruleOnBack }: { card: ClassicCard; danger: DangerLevel; title: string; scale: number; reader: object; ruleOnBack: boolean }) {
  const { t, language, cardDisplay } = useApp();
  const fonts = classicFonts(language);
  const em = fonts.title === 'Play-Bold' ? LETTER_EM.cyrillic : LETTER_EM.latin;
  const boss = bossOf(card);
  if (boss && card.kind === 'classicSpawn') {
    return <ClassicBossFace card={card} boss={boss} danger={danger} title={title} scale={scale} reader={reader} fonts={fonts} em={em} current={cardDisplay === 'current'} ruleOnBack={ruleOnBack} />;
  }
  const rows = rowsOf(card, t);
  const symbols = card.kind === 'classicSpawn' ? HEADER_SYMBOLS[card.header] : [];
  const headerBox = symbols.length > 0 ? HEADER.beside : HEADER.alone;
  const headerText = title.toUpperCase();
  const headerSize = fitFont(headerText, { width: headerBox.width * DESIGN_WIDTH, height: headerBox.height * CARD_HEIGHT }, HEADER_FIT, em).size;

  const rowOf = (level: DangerLevel, box: Box, split: number, veiled: boolean) => {
    const content = rows[DANGER_LEVELS.indexOf(level)];
    return (
      <ClassicRow key={level} level={level} box={box} split={split} content={content} veiled={veiled} fonts={fonts} em={em} scale={scale} />
    );
  };

  const rowBoxes = PRINTED_LEVELS.map((_, index): Box => ({ left: ROWS.left, top: ROWS.top + index * ROWS.pitch, width: ROWS.right - ROWS.left, height: ROWS.height }));
  const current = PRINTED_LEVELS.indexOf(danger);
  const columnCentre = ROWS.top + (3 * ROWS.pitch + ROWS.height) / 2;

  return (
    <View style={[styles.face, { borderRadius: 12 * scale }]} {...reader}>
      <Image source={FACES[groundOf(card)]} style={styles.blank} resizeMode="stretch" />
      {symbols.length > 0 && (
        <View style={place(HEADER.symbol)} pointerEvents="none">
          {symbols.map(({ source, box }, index) => (
            <Image key={index} source={source} style={place(box)} resizeMode="contain" />
          ))}
        </View>
      )}
      <View style={[place(headerBox), styles.centred]} pointerEvents="none">
        <Text style={[styles.header, { fontFamily: fonts.title, fontSize: headerSize * scale, lineHeight: headerSize * HEADER_FIT.line * scale }]}>{headerText}</Text>
      </View>
      <Text style={[styles.number, { right: `${NUMBER.right * 100}%`, top: `${NUMBER.top * 100}%`, fontFamily: fonts.title, fontSize: NUMBER.size * scale, marginRight: -NUMBER.size * NUMBER_SLANT_ROOM * scale }]}>#{Number(card.id.slice(-3))}{SLANT_SPACE}</Text>
      {cardDisplay === 'current'
        ? rowOf(danger, { left: LONE_ROW.left, top: columnCentre - LONE_ROW.height / 2, width: LONE_ROW.right - LONE_ROW.left, height: LONE_ROW.height }, LONE_ROW.split, false)
        : (
          <>
            {PRINTED_LEVELS.map((level, index) => (index === current ? null : rowOf(level, rowBoxes[index], ROWS.split, true)))}
            {rowOf(
              danger,
              { left: rowBoxes[current].left - CURRENT_GROW, top: rowBoxes[current].top - CURRENT_GROW, width: rowBoxes[current].width + 2 * CURRENT_GROW, height: rowBoxes[current].height + 2 * CURRENT_GROW },
              ROWS.split,
              false,
            )}
          </>
        )}
    </View>
  );
}

function ClassicBossFace({ card, boss, danger, title, scale, reader, fonts, em, current, ruleOnBack }: {
  card: Extract<ClassicCard, { kind: 'classicSpawn' }>;
  boss: ClassicBoss;
  danger: DangerLevel;
  title: string;
  scale: number;
  reader: object;
  fonts: { title: string; text: string };
  em: number;
  current: boolean;
  ruleOnBack: boolean;
}) {
  const headerText = title.toUpperCase();
  const headerSize = fitFont(headerText, { width: HEADER.alone.width * DESIGN_WIDTH * 0.8, height: HEADER.alone.height * CARD_HEIGHT }, HEADER_FIT, em).size;
  const { tabs } = BOSS_LAYOUT;
  const columnCentre = ROWS.top + (3 * ROWS.pitch + ROWS.height) / 2;
  const tab = (level: DangerLevel, box: Box, veiled: boolean) => {
    const count = card.levels[DANGER_LEVELS.indexOf(level)]?.count ?? 0;
    const height = box.height * CARD_HEIGHT;
    return (
      <View key={level} style={[place(box), styles.colour, styles.tab, { backgroundColor: CLASSIC_COLORS.levels[level] }]} pointerEvents="none">
        <Text style={[styles.count, { fontFamily: fonts.title, fontSize: height * COUNT_SHARE * scale, lineHeight: height * COUNT_SHARE * 1.15 * scale }]}>{count === 0 ? '0' : `${count}x`}</Text>
        {veiled && <View style={[StyleSheet.absoluteFill, { backgroundColor: CLASSIC_COLORS.veil }]} />}
      </View>
    );
  };
  const tabBox = (index: number): Box => ({ left: tabs.left, top: ROWS.top + index * ROWS.pitch, width: tabs.right - tabs.left, height: ROWS.height });
  const at = PRINTED_LEVELS.indexOf(danger);
  return (
    <View style={[styles.face, { borderRadius: 12 * scale }]} {...reader}>
      <Image source={FACES.red} style={styles.blank} resizeMode="stretch" />
      <Image source={BOSS_ART[boss]} style={place(BOSS_ART_BOX[boss] ?? BOSS_LAYOUT.art)} resizeMode="contain" />
      <View style={[place({ ...HEADER.alone, width: HEADER.alone.width * 0.8 }), styles.centred]} pointerEvents="none">
        <Text style={[styles.header, { fontFamily: fonts.title, fontSize: headerSize * scale, lineHeight: headerSize * HEADER_FIT.line * scale }]}>{headerText}</Text>
      </View>
      <Text style={[styles.number, { right: `${NUMBER.right * 100}%`, top: `${NUMBER.top * 100}%`, fontFamily: fonts.title, fontSize: NUMBER.size * scale, marginRight: -NUMBER.size * NUMBER_SLANT_ROOM * scale }]}>#{Number(card.id.slice(-3))}{SLANT_SPACE}</Text>
      {ruleOnBack && (
        <View style={[styles.info, { left: `${INFO.left * 100}%`, top: `${INFO.top * 100}%`, width: INFO.size * scale, height: INFO.size * scale, borderRadius: (INFO.size / 2) * scale, borderWidth: 1.5 * scale }]} pointerEvents="none">
          <Text style={[styles.infoText, { fontSize: 12 * scale, lineHeight: 14 * scale }]}>i</Text>
        </View>
      )}
      {current
        ? tab(danger, { left: tabs.left, top: columnCentre - BOSS_LAYOUT.lone.height / 2, width: tabs.right - tabs.left, height: BOSS_LAYOUT.lone.height }, false)
        : PRINTED_LEVELS.map((level, index) => tab(level, tabBox(index), index !== at))}
    </View>
  );
}

function ClassicRow({ level, box, split, content, veiled, fonts, em, scale }: { level: DangerLevel; box: Box; split: number; content: RowContent; veiled: boolean; fonts: { title: string; text: string }; em: number; scale: number }) {
  const height = box.height * CARD_HEIGHT;
  const labelShare = (split - box.left) / box.width;
  const labelWidth = labelShare * box.width * DESIGN_WIDTH - 2 * PADDING;
  const text = content.label.toUpperCase();
  const size = content.long
    ? fitFont(text, { width: labelWidth, height: height - 2 * PADDING }, LINE_FIT, em).size
    : Math.min(height * WORD_FIT.share, labelWidth / (em * Math.max(1, text.length)));
  const group = content.figure?.startsWith('all:');
  const countText = content.count === undefined ? '' : content.count === 0 ? '0' : `${content.count}x`;
  const colourWidth = (1 - labelShare) * box.width * DESIGN_WIDTH;
  const figure = content.figure ? FIGURES[content.figure] : undefined;
  const figureHeight = figure ? Math.min(height * FIGURE_HEIGHT, (colourWidth * (figure.width ?? FIGURE_WIDTH)) / figure.ratio) : 0;
  const figureWidth = figure ? figureHeight * figure.ratio : 0;
  const countRoom = colourWidth - 2 * PADDING - figureWidth - FIGURE_MARGIN;
  const countSize = Math.min(height * COUNT_SHARE, countRoom / (COUNT_EM * Math.max(1, countText.length)));
  return (
    <View style={[place(box), styles.row]} pointerEvents="none">
      <View style={[styles.label, { width: `${labelShare * 100}%`, paddingHorizontal: PADDING * scale }]}>
        <Text style={[styles.word, { fontFamily: content.long ? fonts.text : fonts.title, fontSize: size * scale, lineHeight: size * (content.long ? LINE_FIT.line : WORD_FIT.line) * scale }]} numberOfLines={content.long ? LINE_FIT.lines : 1} adjustsFontSizeToFit={!content.long} minimumFontScale={WORD_FIT.minScale}>
          {text}
        </Text>
      </View>
      <View style={[styles.colour, { backgroundColor: CLASSIC_COLORS.levels[level] }]}>
        {figure && (
          <Image
            source={figure.source}
            style={group ? styles.group : [styles.figure, { right: FIGURE_MARGIN * scale, top: ((height - figureHeight) / 2) * scale, width: figureWidth * scale, height: figureHeight * scale }]}
            resizeMode="contain"
          />
        )}
        {content.count !== undefined && (
          <Text style={[styles.count, { fontFamily: fonts.title, fontSize: countSize * scale, lineHeight: countSize * 1.15 * scale, paddingLeft: PADDING * scale }]}>
            {countText}
          </Text>
        )}
      </View>
      {veiled && <View style={[StyleSheet.absoluteFill, { backgroundColor: CLASSIC_COLORS.veil }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, overflow: 'hidden', backgroundColor: CARD_COLORS.ink },
  // Width and height given: an Image with only its four edges set keeps its own size on Android.
  blank: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  centred: { justifyContent: 'center', alignItems: 'center' },
  header: { color: CLASSIC_COLORS.ink, textAlign: 'center', fontWeight: 'normal', includeFontPadding: false },
  number: { position: 'absolute', color: CLASSIC_COLORS.number, fontStyle: 'italic', fontWeight: 'normal' },
  row: { flexDirection: 'row' },
  label: { justifyContent: 'center', alignItems: 'center', backgroundColor: CLASSIC_COLORS.label },
  word: { color: CLASSIC_COLORS.ink, textAlign: 'center', fontWeight: 'normal', includeFontPadding: false },
  colour: { flex: 1, justifyContent: 'center', overflow: 'hidden' },
  count: { color: CLASSIC_COLORS.count, fontWeight: 'normal', includeFontPadding: false, textShadowColor: 'rgba(0, 0, 0, 0.35)', textShadowRadius: 2 },
  figure: { position: 'absolute' },
  tab: { alignItems: 'center' },
  info: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: CARD_COLORS.ink, borderColor: '#ffffff' },
  infoText: { color: '#ffffff', fontWeight: '900', fontStyle: 'italic' },
  group: { position: 'absolute', left: '3%', right: '3%', top: '6%', bottom: 0, width: '94%', height: '94%' },
});
