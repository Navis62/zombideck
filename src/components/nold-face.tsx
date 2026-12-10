import { Image, type ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

import { fitFont } from '@/components/marvel-face';
import { noldNumber } from '@/data/nold';
import { DANGER_LEVELS } from '@/game/engine';
import { useApp } from '@/game/store';
import type { DangerLevel, NoldCard, NoldGhoul } from '@/game/types';
import type { Translate } from '@/i18n/translations';
import { NOLD_COLORS, noldFonts } from '@/theme';

/**
 * A Night of the Living Dead Ghoul card drawn like the printed one: the Ghoul in black and white on the sepia field,
 * an off-white title strip (grey and taller on Relative cards, a black frame on Barricade cards), and on the right
 * the four Danger Levels, Red on top: a white box with the count and a coloured strip running off the edge. Relative
 * and Barricade cards print one tall text panel for Red, Orange and Yellow and a box for Blue.
 * Boxes are shares of the card, measured on the 237 x 367 scans of the printed cards.
 */
type Box = { left: number; top: number; width: number; height: number };

const DESIGN_WIDTH = 230;
const CARD_HEIGHT = (DESIGN_WIDTH * 88) / 63;
const PRINTED_LEVELS = [...DANGER_LEVELS].reverse();

/** Heights over the 1024 px card: the 150 and 220 px title strips, the frame bands ending at 220 and starting at 870. */
const STRIP = { spawn: 0.146, relative: 0.215, barricadeTop: 0.215, barricadeBottom: 0.15 };
const TITLE = { left: 0.05, top: 0.012, right: 0.16 };
const NUMBER = { right: 0.05, top: 0.02, size: 11 };
/** Count boxes on the scans: from y 0.258, every 0.158, 0.13 tall; the box from x 0.722, the strip from 0.9 to the edge. */
const ROWS = { top: 0.258, pitch: 0.158, height: 0.13, left: 0.722, split: 0.9 };
/** The text panel (Red to Yellow) and the Blue box of the Relative and Barricade cards. */
const PANEL = { left: 0.45, split: 0.893, top: 0.28, bottom: 0.7, blueTop: 0.734, blueBottom: 0.856 };
/** The current level alone: one larger box, centred where the column stands. */
const LONE = { left: 0.5, height: 0.22 };
const CURRENT_GROW = 0.01;
/** The figure stands on the card, or inside the window of the Barricade frame; the Relative stands lower and further left, its head under the taller strip, its feet off the card. */
const FIGURE = { left: 0.02, height: 0.86, barricadeHeight: 0.62, relativeDrop: 0.08, relativeLeft: -0.04 };
/** The quotes as large as their space allows, never smaller than a readable size. */
const QUOTE_FIT = { max: 12, min: 8, line: 1.18, lines: 3 };
/** The Barricade quote starts right of the enlarge button (zoom-button.tsx: 30 px + 6 px inset, plus a margin, in screen px), which sits in the bottom left corner; the enlarged card has none. */
const BARRICADE_QUOTE = { left: 0.06, right: 0.04, zoomClearance: 40 };
/** On Relative cards the quote runs under the title, across the grey strip: the strip height the quote leaves the title. */
const RELATIVE_QUOTE = { titleRoom: 0.11, top: 0.12, height: 0.085 };
/** A line tall enough for the accent of a capital ("RÔDEURS"), which Android cuts off a tighter line. */
const TITLE_FIT = { max: 24, min: 10, line: 1.05, lines: 2 };
/** Room above the first line for a capital's accent, which Android clips at the top of the text otherwise. */
const ACCENT_ROOM = 0.22;
const PANEL_FIT = { max: 15, min: 7, line: 1.12, lines: 6 };
const BOX_FIT = { max: 13, min: 7, line: 1.08, lines: 2 };
/** Anton capitals and Barlow Condensed as a share of the font size, as for the other universes. */
const LETTER_EM = { title: 0.45, text: 0.42, cyrillic: 0.62 };
const ICON_SIZE = 0.16;
const OUTLINE = 1.6;

/** The Ghouls standing on the cards, with their width over height (a test checks it). */
const FIGURES: Record<NoldGhoul | 'relative', { source: ImageSourcePropType; ratio: number }> = {
  noldWalker: { source: require('../../assets/nold/zombies/walker-official.png'), ratio: 0.395 },
  noldBreaker: { source: require('../../assets/nold/zombies/breaker-official.png'), ratio: 0.580 },
  noldFatty: { source: require('../../assets/nold/zombies/fatty-official.png'), ratio: 0.693 },
  relative: { source: require('../../assets/nold/zombies/relative-official.png'), ratio: 0.686 },
};
const FIELD = require('../../assets/nold/cards/background-spawn.jpg');
const PARTS = {
  strip: require('../../assets/nold/cards/title-strip.png'),
  stripRelative: require('../../assets/nold/cards/title-strip-relative.png'),
  frame: require('../../assets/nold/cards/frame-barricade.png'),
  box: require('../../assets/nold/cards/count-box.png'),
  panel: require('../../assets/nold/cards/text-panel.png'),
  blueBox: require('../../assets/nold/cards/text-box.png'),
  icon: require('../../assets/nold/cards/icon-barricade.png'),
};

const figureOf = (card: NoldCard) => FIGURES[card.kind === 'noldRelative' ? 'relative' : card.zombie];

/** The title strip of a card, its title for a screen reader too. */
export function noldTitle(card: NoldCard, t: Translate): string {
  switch (card.kind) {
    case 'noldSpawn':
      return t(`nold.title.${card.zombie}`);
    case 'noldRelative':
      return t('nold.title.relative');
    case 'noldBarricade':
      return t('nold.title.barricade');
  }
}

/** What a level of the card prints, as one line: "x7", "1 Relative. Survivors shift to Romero ID", "Nothing happens". */
function levelText(card: NoldCard, level: DangerLevel, t: Translate): string {
  if (card.kind === 'noldSpawn') return `${card.counts[DANGER_LEVELS.indexOf(level)]} ${t(`nold.zombie.${card.zombie}`)}`;
  if (card.kind === 'noldRelative') return level === 'blue' ? t('nold.nothing') : `${t('nold.oneRelative')}. ${t('nold.romeroShift')}`;
  return level === 'blue' ? t('nold.nothingHappens') : `${t('nold.everyZone')} ${t(`nold.with.${card.zombie}`)}`;
}

/** What the card does at `danger`, as a screen reader says it: "Red: 7 Walkers". */
export function noldSpoken(card: NoldCard, danger: DangerLevel, t: Translate): string {
  return `${t(`danger.${danger}`)}: ${levelText(card, danger, t)}`;
}

const place = (box: Box) => ({ position: 'absolute' as const, left: `${box.left * 100}%`, top: `${box.top * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` });

export function NoldFace({ card, danger, title, scale, reader, zoomButton }: { card: NoldCard; danger: DangerLevel; title: string; scale: number; reader: object; zoomButton?: boolean }) {
  const { t, language, cardDisplay } = useApp();
  const fonts = noldFonts(language);
  const cyrillic = fonts.title === 'Play-Bold';
  const em = { title: cyrillic ? LETTER_EM.cyrillic : LETTER_EM.title, text: cyrillic ? LETTER_EM.cyrillic : LETTER_EM.text };
  const current = cardDisplay === 'current';
  const figure = figureOf(card);
  const barricade = card.kind === 'noldBarricade';
  const relative = card.kind === 'noldRelative';
  const stripHeight = barricade ? STRIP.barricadeTop : relative ? STRIP.relative : STRIP.spawn;
  const titleText = title.toUpperCase();
  const titleBox = { width: (1 - TITLE.left - TITLE.right) * DESIGN_WIDTH, height: (stripHeight - (relative ? RELATIVE_QUOTE.titleRoom : 0.02)) * CARD_HEIGHT };
  const titleSize = fitFont(titleText, titleBox, TITLE_FIT, em.title).size;
  const ink = barricade ? NOLD_COLORS.inkLight : NOLD_COLORS.ink;
  const figureBottom = barricade ? STRIP.barricadeBottom : relative ? -FIGURE.relativeDrop : 0;
  const figureHeight = barricade ? FIGURE.barricadeHeight : FIGURE.height;
  const quoteLeft = zoomButton ? Math.max(BARRICADE_QUOTE.left, BARRICADE_QUOTE.zoomClearance / (DESIGN_WIDTH * scale)) : BARRICADE_QUOTE.left;

  return (
    <View style={[styles.face, { borderRadius: 12 * scale }]} {...reader}>
      <Image source={FIELD} style={styles.fill} resizeMode="cover" />
      <Image
        source={figure.source}
        style={[styles.figure, { left: `${(relative ? FIGURE.relativeLeft : FIGURE.left) * 100}%`, bottom: `${figureBottom * 100}%`, height: `${figureHeight * 100}%`, width: `${((figureHeight * CARD_HEIGHT * figure.ratio) / DESIGN_WIDTH) * 100}%` }]}
        resizeMode="contain"
      />
      {barricade ? (
        <>
          <Image source={PARTS.frame} style={styles.fill} resizeMode="stretch" />
          <Quote text={t('nold.quote.barricade')} box={{ left: quoteLeft, top: 1 - STRIP.barricadeBottom + 0.015, width: 1 - quoteLeft - BARRICADE_QUOTE.right, height: STRIP.barricadeBottom - 0.025 }} centred colour={NOLD_COLORS.inkLight} font={fonts.text} em={em.text} scale={scale} />
        </>
      ) : (
        <Image source={relative ? PARTS.stripRelative : PARTS.strip} style={[styles.strip, { height: `${stripHeight * 100}%` }]} resizeMode="stretch" />
      )}
      <View style={[place({ left: TITLE.left, top: TITLE.top, width: 1 - TITLE.left - TITLE.right, height: titleBox.height / CARD_HEIGHT }), styles.titleBox]} pointerEvents="none">
        <Text style={{ fontFamily: fonts.title, color: relative ? NOLD_COLORS.inkLight : ink, fontSize: titleSize * scale, lineHeight: titleSize * TITLE_FIT.line * scale, paddingTop: titleSize * ACCENT_ROOM * scale }}>{titleText}</Text>
      </View>
      {relative && (
        <Quote text={t('nold.quote.relative')} box={{ left: TITLE.left, top: RELATIVE_QUOTE.top, width: 1 - 2 * TITLE.left, height: RELATIVE_QUOTE.height }} colour={NOLD_COLORS.inkLight} font={fonts.text} em={em.text} scale={scale} />
      )}
      <Text style={[styles.number, { right: `${NUMBER.right * 100}%`, top: `${NUMBER.top * 100}%`, fontFamily: fonts.title, fontSize: NUMBER.size * scale, color: barricade || relative ? NOLD_COLORS.inkLight : NOLD_COLORS.number }]}>
        {String(noldNumber(card)).padStart(2, '0')}
      </Text>
      {card.kind === 'noldSpawn'
        ? <CountColumn card={card} danger={danger} current={current} fonts={fonts} scale={scale} />
        : <TextColumn card={card} danger={danger} current={current} fonts={fonts} em={em.text} scale={scale} t={t} />}
    </View>
  );
}

function Quote({ text, box, colour, font, em, scale, centred }: { text: string; box: Box; colour: string; font: string; em: number; scale: number; centred?: boolean }) {
  const size = fitFont(text, { width: box.width * DESIGN_WIDTH, height: box.height * CARD_HEIGHT }, QUOTE_FIT, em).size;
  return (
    <View style={[place(box), { justifyContent: 'center' }]} pointerEvents="none">
      <Text style={{ fontFamily: font, fontStyle: 'italic', color: colour, fontSize: size * scale, lineHeight: size * QUOTE_FIT.line * scale, textAlign: centred ? 'center' : 'right' }}>{text}</Text>
    </View>
  );
}

/** One white box and its strip; `veiled` dims a level other than the current one. */
function LevelBox({ level, box, split, veiled, scale, part = PARTS.box, children }: { level: DangerLevel; box: Box; split: number; veiled: boolean; scale: number; part?: ImageSourcePropType; children: React.ReactNode }) {
  const share = (split - box.left) / box.width;
  return (
    <View style={place(box)}>
      <View style={[styles.levelStrip, { left: `${share * 100}%`, borderWidth: OUTLINE * scale, backgroundColor: NOLD_COLORS.levels[level] }]} />
      <Part source={part} share={share}>{children}</Part>
      {veiled && <View style={styles.veil} />}
    </View>
  );
}

/** A blank white box of the card parts, its text on it. */
function Part({ source, share, children }: { source: ImageSourcePropType; share: number; children: React.ReactNode }) {
  return (
    <View style={[styles.box, { width: `${share * 100}%` }]}>
      <Image source={source} style={styles.fill} resizeMode="stretch" />
      {children}
    </View>
  );
}

function CountColumn({ card, danger, current, fonts, scale }: { card: Extract<NoldCard, { kind: 'noldSpawn' }>; danger: DangerLevel; current: boolean; fonts: { count: string }; scale: number }) {
  const count = (level: DangerLevel, box: Box) => {
    const size = box.height * CARD_HEIGHT * 0.62;
    return <Text style={[styles.count, { fontFamily: fonts.count, fontSize: size * scale, lineHeight: size * 1.1 * scale }]}>x{card.counts[DANGER_LEVELS.indexOf(level)]}</Text>;
  };
  if (current) {
    const centre = ROWS.top + (3 * ROWS.pitch + ROWS.height) / 2;
    const box = { left: LONE.left, top: centre - LONE.height / 2, width: 1 - LONE.left, height: LONE.height };
    return <LevelBox level={danger} box={box} split={0.86} veiled={false} scale={scale}>{count(danger, box)}</LevelBox>;
  }
  const at = (index: number, grow = 0): Box => ({ left: ROWS.left - grow, top: ROWS.top + index * ROWS.pitch - grow, width: 1 - ROWS.left + grow, height: ROWS.height + 2 * grow });
  const currentIndex = PRINTED_LEVELS.indexOf(danger);
  return (
    <>
      {PRINTED_LEVELS.map((level, index) => (index === currentIndex ? null : (
        <LevelBox key={level} level={level} box={at(index)} split={ROWS.split} veiled scale={scale}>{count(level, at(index))}</LevelBox>
      )))}
      <LevelBox level={danger} box={at(currentIndex, CURRENT_GROW)} split={ROWS.split} veiled={false} scale={scale}>{count(danger, at(currentIndex, CURRENT_GROW))}</LevelBox>
    </>
  );
}

function TextColumn({ card, danger, current, fonts, em, scale, t }: { card: Extract<NoldCard, { kind: 'noldRelative' | 'noldBarricade' }>; danger: DangerLevel; current: boolean; fonts: { text: string; bold: string }; em: number; scale: number; t: Translate }) {
  const panel: Box = { left: PANEL.left, top: PANEL.top, width: 1 - PANEL.left, height: PANEL.bottom - PANEL.top };
  const blue: Box = { left: PANEL.left, top: PANEL.blueTop, width: 1 - PANEL.left, height: PANEL.blueBottom - PANEL.blueTop };
  const boxWidth = (PANEL.split - PANEL.left) * DESIGN_WIDTH;
  const panelLines = card.kind === 'noldRelative'
    ? [{ text: t('nold.oneRelative'), bold: true }, { text: t('nold.romeroShift'), bold: false }]
    : [{ text: t('nold.everyZone'), bold: false }, { text: t(`nold.with.${card.zombie}`).toUpperCase(), bold: true }];
  const panelSize = fitFont(panelLines.map((line) => line.text).join(' '), { width: boxWidth * 0.86, height: panel.height * CARD_HEIGHT * (card.kind === 'noldBarricade' ? 0.6 : 0.85) }, PANEL_FIT, em).size;
  const blueText = t(card.kind === 'noldRelative' ? 'nold.nothing' : 'nold.nothingHappens');
  const blueSize = fitFont(blueText, { width: boxWidth * 0.86, height: blue.height * CARD_HEIGHT * 0.8 }, BOX_FIT, em).size;
  const isBlue = danger === 'blue';

  const panelBody = (
    <View style={styles.panelBody}>
      {card.kind === 'noldBarricade' && <BarricadeIcon scale={scale} />}
      {panelLines.map((line, index) => (
        <Text key={index} style={[styles.panelText, { fontFamily: line.bold ? fonts.bold : fonts.text, fontSize: panelSize * scale, lineHeight: panelSize * PANEL_FIT.line * scale }]}>{line.text}</Text>
      ))}
    </View>
  );
  const blueBody = <Text style={[styles.panelText, { fontFamily: fonts.bold, fontSize: blueSize * scale, lineHeight: blueSize * BOX_FIT.line * scale }]}>{blueText}</Text>;

  if (current) {
    const centre = (PANEL.top + PANEL.blueBottom) / 2;
    const height = isBlue ? LONE.height : PANEL.bottom - PANEL.top;
    const box = { left: PANEL.left, top: centre - height / 2, width: 1 - PANEL.left, height };
    return <LevelBox level={danger} box={box} split={PANEL.split} veiled={false} scale={scale} part={isBlue ? PARTS.blueBox : PARTS.panel}>{isBlue ? blueBody : panelBody}</LevelBox>;
  }
  // The panel spans Red, Orange and Yellow: one strip per level beside it, the current one bright.
  const third = panel.height / 3;
  const share = (PANEL.split - PANEL.left) / panel.width;
  return (
    <>
      <View style={place(panel)}>
        <Part source={PARTS.panel} share={share}>{panelBody}</Part>
        {isBlue && <View style={[styles.veil, { width: `${share * 100}%` }]} />}
      </View>
      {PRINTED_LEVELS.slice(0, 3).map((level, index) => (
        <View key={level} style={place({ left: PANEL.split, top: panel.top + index * third, width: 1 - PANEL.split, height: third })}>
          <View style={[styles.levelStrip, { left: 0, borderWidth: OUTLINE * scale, backgroundColor: NOLD_COLORS.levels[level] }]} />
          {level !== danger && <View style={styles.veil} />}
        </View>
      ))}
      <LevelBox level="blue" box={blue} split={PANEL.split} veiled={!isBlue} scale={scale} part={PARTS.blueBox}>{blueBody}</LevelBox>
    </>
  );
}

/** The round mark of the Barricade and Door Opening cards. */
function BarricadeIcon({ scale }: { scale: number }) {
  const size = ICON_SIZE * DESIGN_WIDTH * scale;
  return <Image source={PARTS.icon} style={{ width: size, height: size, marginBottom: size * 0.15, alignSelf: 'center' }} />;
}

const styles = StyleSheet.create({
  face: { flex: 1, overflow: 'hidden', backgroundColor: NOLD_COLORS.face },
  fill: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  figure: { position: 'absolute' },
  strip: { position: 'absolute', top: 0, left: 0, width: '100%' },
  titleBox: { justifyContent: 'center' },
  number: { position: 'absolute' },
  box: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  levelStrip: { position: 'absolute', top: 0, bottom: 0, right: -4, borderColor: NOLD_COLORS.ink },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: NOLD_COLORS.veil },
  count: { color: NOLD_COLORS.ink, includeFontPadding: false },
  panelBody: { alignSelf: 'stretch', alignItems: 'stretch', justifyContent: 'center', paddingHorizontal: 4 },
  panelText: { color: NOLD_COLORS.ink, textAlign: 'center', includeFontPadding: false },
});
