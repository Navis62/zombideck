import { Image, type ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

import { AOTD_PARTS } from '@/components/aotd-parts';
import { fitFont } from '@/components/marvel-face';
import { aotdNumber } from '@/data/aotd';
import { DANGER_LEVELS } from '@/game/engine';
import { useApp } from '@/game/store';
import type { AotdAbomination, AotdCard, AotdZombie, DangerLevel } from '@/game/types';
import type { Translate } from '@/i18n/translations';
import { AOTD_COLORS, aotdFonts } from '@/theme';

type Box = { left: number; top: number; width: number; height: number };

const DESIGN_WIDTH = 230;
const CARD_HEIGHT = (DESIGN_WIDTH * 88) / 63;
const PRINTED_LEVELS = [...DANGER_LEVELS].reverse();

// Rulebook pp.15/22, #001/#015 (234 x 360). The header line runs from (0,60) to (234,40).
// The count outlines start at x=142 and y=99/150/201/252, run to the edge, and are 42 px high.
// On the 18-card photo, #016 spans about 165 x 255 px, with its rows starting about 99 px from the left.
const BAND: Box = { left: 0, top: 0, width: 1, height: 63 / 360 };
const TITLE = { left: 0.075, top: 0.017, right: 0.25, height: 0.111 };
const NUMBER = { right: 0.065, top: 0.035, size: 12 };
const ROWS = { top: 97 / 360, pitch: 51 / 360, height: 46 / 360, left: 140 / 234, right: 0 };
const LONE = { left: 0.45, height: 0.18 };
const CURRENT_GROW = 0.008;

/**
 * A whole figure (width / height `ratio`) as large as fits between `areaTop` and `areaBottom`, centred across
 * the card and around `centreY`, the height where the earlier cropped figure sat.
 */
function whole(ratio: number, centreY: number, areaTop: number, areaBottom: number): Box {
  const height = Math.min(areaBottom - areaTop, DESIGN_WIDTH / ratio / CARD_HEIGHT);
  const width = (height * CARD_HEIGHT * ratio) / DESIGN_WIDTH;
  const top = Math.min(Math.max(centreY - height / 2, areaTop), areaBottom - height);
  return { left: (1 - width) / 2, top, width, height };
}

// The rulebook p.17 tiger and Queen, whole (480 x 334 and 319 x 425).
const FIGURE: Record<AotdZombie | AotdAbomination, { source: ImageSourcePropType; box: Box }> = {
  aotdShambler: { source: require('../../assets/aotd/zombies/shambler-official.png'), box: { left: 0, top: 48 / 360, width: 0.7760, height: 312 / 360 } },
  aotdAlpha: { source: require('../../assets/aotd/zombies/alpha-official.png'), box: { left: 0, top: 47 / 360, width: 0.9023, height: 313 / 360 } },
  valentine: { source: require('../../assets/aotd/abominations/valentine-official.png'), box: whole(480 / 334, 0.587, BAND.height, 1) },
  queen: { source: require('../../assets/aotd/abominations/queen-official.png'), box: whole(319 / 425, 0.555, BAND.height, 1) },
};
// Rulebook p.23 (193 x 273): the order panel starts at y=197. The title bridges
// the panel's top edge at (24,185)..(169,211), with the order underneath.
const ZEUS_TITLE: Box = { left: 0.115, top: 0.671, width: 0.77, height: 0.109 };
// The rulebook p.18 Zeus (337 x 278), x = 120 on the card centre line (his chest a little right of it); the end of his cape and his
// feet run off the edge and under the title.
const ZEUS_RATIO = 337 / 278;
const ZEUS_HEIGHT = 0.7;
const ZEUS_WIDTH = (ZEUS_HEIGHT * CARD_HEIGHT * ZEUS_RATIO) / DESIGN_WIDTH;
const ZEUS = { source: require('../../assets/aotd/abominations/zeus-official.png'), box: { left: 0.5 - (120 / 337) * ZEUS_WIDTH, top: 0.07, width: ZEUS_WIDTH, height: ZEUS_HEIGHT } };
const ZEUS_PANEL: Box = { left: 0, top: 0.715, width: 1, height: 0.285 };
const ZEUS_ORDER: Box = { left: 0.03, top: 0.783, width: 0.94, height: 0.195 };
const BACKGROUND = { spawn: require('../../assets/aotd/cards/background-spawn.jpg'), zeus: require('../../assets/aotd/cards/background-zeus.jpg') };
/** The note of an Abomination card drawn while its Abomination is on the board: a band across the card. */
const IDLE = { top: 0.4, height: 0.2 };

const TITLE_FIT = { max: 26, min: 10, line: 1.08, lines: 1 };
const ZEUS_TITLE_FIT = { max: 16, min: 8, line: 1.08, lines: 2 };
const ORDER_FIT = { max: 16, min: 7, line: 1.15, lines: 5 };
const IDLE_FIT = { max: 15, min: 7, line: 1.12, lines: 3 };
/** Anton capitals and Barlow Condensed as a share of the font size, as for the other universes. */
const LETTER_EM = { title: 0.45, text: 0.42, cyrillic: 0.62 };
const GLOW_RADIUS = 6;

/** The title of a card, its title for a screen reader too: "Shamblers", or a Zeus Orders card's spawn "Spawn 4 Shamblers". */
export function aotdTitle(card: AotdCard, t: Translate): string {
  if (card.kind !== 'zeusOrder') return t(`aotd.title.${card.zombie}`);
  return card.count === 1 ? t(`aotd.spawnOne.${card.zombie}`) : t(`aotd.spawn.${card.zombie}`, { count: card.count });
}

/** The order printed on a Zeus Orders card. */
export function zeusOrderText(card: Extract<AotdCard, { kind: 'zeusOrder' }>, t: Translate): string {
  const { order } = card;
  switch (order.kind) {
    case 'activate':
      return card.zombie === 'aotdShambler' ? t('aotd.order.shamblers', { times: order.times }) : t('aotd.order.alphas');
    case 'besideNoise':
      return t(card.count === 1 ? 'aotd.order.noiseOne' : 'aotd.order.noiseMany');
    case 'atSleepers':
      return t('aotd.order.sleepers');
    case 'none':
      return t('aotd.order.none');
  }
}

/** What the card does at `danger`, as a screen reader says it: "Red: 4", the order of a Zeus card, or why nothing happens. */
export function aotdSpoken(card: AotdCard, danger: DangerLevel, t: Translate, idle: boolean): string {
  if (card.kind === 'zeusOrder') return zeusOrderText(card, t);
  if (idle) return t('aotd.alreadyOnBoard');
  return `${t(`danger.${danger}`)}: ${card.counts[DANGER_LEVELS.indexOf(danger)]}`;
}

const place = (box: Box) => ({ position: 'absolute' as const, left: `${box.left * 100}%`, top: `${box.top * 100}%`, width: `${box.width * 100}%`, height: `${box.height * 100}%` });
const glow = (colour: string, scale: number) => ({ textShadowColor: colour, textShadowRadius: GLOW_RADIUS * scale, textShadowOffset: { width: 0, height: 0 } });

export function AotdFace({ card, danger, title, scale, reader, idle }: { card: AotdCard; danger: DangerLevel; title: string; scale: number; reader: object; idle: boolean }) {
  const { t, language, cardDisplay } = useApp();
  const fonts = aotdFonts(language);
  const cyrillic = fonts.title === 'Play-Bold';
  const em = { title: cyrillic ? LETTER_EM.cyrillic : LETTER_EM.title, text: cyrillic ? LETTER_EM.cyrillic : LETTER_EM.text };
  const zeus = card.kind === 'zeusOrder';
  const titleText = title.toUpperCase();

  if (zeus) {
    const order = zeusOrderText(card, t);
    const titleSize = fitFont(titleText, { width: ZEUS_TITLE.width * DESIGN_WIDTH * 0.92, height: ZEUS_TITLE.height * CARD_HEIGHT * 0.8 }, ZEUS_TITLE_FIT, em.title).size;
    const orderSize = fitFont(order, { width: ZEUS_ORDER.width * DESIGN_WIDTH * 0.95, height: ZEUS_ORDER.height * CARD_HEIGHT * 0.88 }, ORDER_FIT, em.text).size;
    return (
      <View style={[styles.face, { borderRadius: 12 * scale }]} {...reader}>
        <Image source={BACKGROUND.zeus} style={styles.fill} resizeMode="cover" />
        <Image source={ZEUS.source} style={place(ZEUS.box)} resizeMode="stretch" />
        <Image source={AOTD_PARTS.zeusPanel} style={place(ZEUS_PANEL)} resizeMode="stretch" />
        <Image source={AOTD_PARTS.zeusTitle} style={place(ZEUS_TITLE)} resizeMode="stretch" />
        <View style={[place(ZEUS_TITLE), styles.centred]} pointerEvents="none">
          <Text style={[styles.title, glow(AOTD_COLORS.zeusGlow, scale), { fontFamily: fonts.title, color: AOTD_COLORS.ink, fontSize: titleSize * scale, lineHeight: titleSize * ZEUS_TITLE_FIT.line * scale, textAlign: 'center' }]}>{titleText}</Text>
        </View>
        <View style={[place(ZEUS_ORDER), styles.centred]} pointerEvents="none">
          <Text style={[styles.text, { fontFamily: fonts.text, fontSize: orderSize * scale, lineHeight: orderSize * ORDER_FIT.line * scale }]}>{order}</Text>
        </View>
      </View>
    );
  }

  const figure = FIGURE[card.zombie];
  const titleBox = { width: (1 - TITLE.left - TITLE.right) * DESIGN_WIDTH, height: TITLE.height * CARD_HEIGHT };
  const titleSize = fitFont(titleText, titleBox, TITLE_FIT, em.title).size;
  return (
    <View style={[styles.face, { borderRadius: 12 * scale }]} {...reader}>
      <Image source={BACKGROUND.spawn} style={styles.fill} resizeMode="cover" />
      <Image source={AOTD_PARTS.titleBand} style={place(BAND)} resizeMode="stretch" />
      <Image source={figure.source} style={place(figure.box)} resizeMode="stretch" />
      <View style={[place({ left: TITLE.left, top: TITLE.top, width: 1 - TITLE.left - TITLE.right, height: TITLE.height }), styles.titleBox]} pointerEvents="none">
        <Text style={[styles.title, glow(AOTD_COLORS.glow, scale), { fontFamily: fonts.title, color: AOTD_COLORS.neon, fontSize: titleSize * scale, lineHeight: titleSize * TITLE_FIT.line * scale }]} numberOfLines={1}>
          {titleText}
        </Text>
      </View>
      <Text style={[styles.number, { right: `${NUMBER.right * 100}%`, top: `${NUMBER.top * 100}%`, fontFamily: fonts.title, fontSize: NUMBER.size * scale }]}>
        #{String(aotdNumber(card)).padStart(3, '0')}
      </Text>
      <Counts counts={card.counts} danger={danger} current={cardDisplay === 'current'} font={fonts.count} scale={scale} />
      {idle && <IdleBand text={t('aotd.alreadyOnBoard')} font={fonts.text} em={em.text} scale={scale} />}
    </View>
  );
}

function Counts({ counts, danger, current, font, scale }: { counts: readonly number[]; danger: DangerLevel; current: boolean; font: string; scale: number }) {
  const count = (level: DangerLevel, box: Box, veiled: boolean) => {
    const size = box.height * CARD_HEIGHT * 0.62;
    return (
      <View key={level} style={[place(box), styles.countBox]}>
        <Image source={AOTD_PARTS.counts[level]} style={styles.fill} resizeMode="stretch" />
        <Text style={[styles.count, { fontFamily: font, fontSize: size * scale, lineHeight: size * 1.15 * scale }]}>x{counts[DANGER_LEVELS.indexOf(level)]}</Text>
        {veiled && <View style={[styles.veil, { borderRadius: 5 * scale }]} />}
      </View>
    );
  };
  if (current) {
    const centre = ROWS.top + (3 * ROWS.pitch + ROWS.height) / 2;
    return count(danger, { left: LONE.left, top: centre - LONE.height / 2, width: 1 - LONE.left - ROWS.right, height: LONE.height }, false);
  }
  const at = (index: number, grow = 0): Box => ({ left: ROWS.left - grow, top: ROWS.top + index * ROWS.pitch - grow, width: 1 - ROWS.left - ROWS.right + 2 * grow, height: ROWS.height + 2 * grow });
  const currentIndex = PRINTED_LEVELS.indexOf(danger);
  return (
    <>
      {PRINTED_LEVELS.map((level, index) => (index === currentIndex ? null : count(level, at(index), true)))}
      {count(danger, at(currentIndex, CURRENT_GROW), false)}
    </>
  );
}

function IdleBand({ text, font, em, scale }: { text: string; font: string; em: number; scale: number }) {
  const size = fitFont(text, { width: DESIGN_WIDTH * 0.84, height: IDLE.height * CARD_HEIGHT * 0.84 }, IDLE_FIT, em).size;
  return (
    <View style={[place({ left: 0, top: IDLE.top, width: 1, height: IDLE.height }), styles.centred, styles.idle]} pointerEvents="none">
      <Text style={[styles.text, { fontFamily: font, fontSize: size * scale, lineHeight: size * IDLE_FIT.line * scale }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { flex: 1, overflow: 'hidden', backgroundColor: AOTD_COLORS.face },
  fill: { ...StyleSheet.absoluteFill, width: '100%', height: '100%' },
  titleBox: { justifyContent: 'center' },
  centred: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  title: { includeFontPadding: false },
  number: { position: 'absolute', color: AOTD_COLORS.number },
  countBox: { justifyContent: 'center' },
  count: { width: '48%', textAlign: 'center', color: AOTD_COLORS.ink, includeFontPadding: false },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: AOTD_COLORS.veil },
  text: { color: AOTD_COLORS.ink, textAlign: 'center', includeFontPadding: false },
  idle: { backgroundColor: AOTD_COLORS.idle },
});
