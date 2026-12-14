import { router } from 'expo-router';
import { useState } from 'react';
import { Image, type ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBackground } from '@/components/app-background';
import { Hazard } from '@/components/hazard';
import { UNIVERSE_PORTRAITS } from '@/components/universe-portrait';
import { ZombieFigure } from '@/components/zombie-art';
import { UNIVERSES, UPCOMING_UNIVERSES, type UpcomingUniverse } from '@/data/universes';
import { UNIVERSE_IDS } from '@/game/engine';
import { useApp } from '@/game/store';
import type { UniverseId } from '@/game/types';
import type { TranslationKey } from '@/i18n/translations';
import { CARD_COLORS, COLORS, PRESSED } from '@/theme';

const GAP = 10;
/** Every universe in sight at once: four tiles a row, two rows filling the screen; more rows scroll. */
const COLUMNS = 4;
const VISIBLE_ROWS = 2;
/** Below this height a tile would squeeze its figures: the grid scrolls instead. */
const MIN_TILE_HEIGHT = 120;

type Slide =
  | {
      kind: 'playable';
      id: UniverseId;
      name: TranslationKey;
      detail: TranslationKey;
      art: ImageSourcePropType;
    }
  | { kind: 'upcoming'; id: UpcomingUniverse; name: TranslationKey };

const PLAYABLE: Record<UniverseId, Omit<Extract<Slide, { kind: 'playable' }>, 'kind' | 'id'>> = {
  modern: {
    name: 'universe.modern',
    detail: 'universe.modernGame',
    art: require('../../assets/modern/backgrounds/ruined-city.jpg'),
  },
  fantasy: {
    name: 'universe.fantasy',
    detail: 'universe.fantasyGame',
    art: require('../../assets/fantasy/backgrounds/ruined-castle.jpg'),
  },
  invader: {
    name: 'universe.invader',
    detail: 'universe.invaderGame',
    art: require('../../assets/invader/backgrounds/mining-outpost.jpg'),
  },
  western: {
    name: 'universe.western',
    detail: 'universe.westernGame',
    art: require('../../assets/western/backgrounds/dusty-town.jpg'),
  },
  marvelZombie: {
    name: 'universe.marvelZombie',
    detail: 'universe.marvelZombieGame',
    art: require('../../assets/marvel/backgrounds/zombie-mode.jpg'),
  },
  marvelHero: {
    name: 'universe.marvelHero',
    detail: 'universe.marvelHeroGame',
    art: require('../../assets/marvel/backgrounds/hero-mode.jpg'),
  },
  classic: {
    name: 'universe.classic',
    detail: 'universe.classicGame',
    art: require('../../assets/classic/backgrounds/red-city.jpg'),
  },
  nold: {
    name: 'universe.nold',
    detail: 'universe.noldGame',
    art: require('../../assets/nold/backgrounds/night-field.jpg'),
  },
  aotd: {
    name: 'universe.aotd',
    detail: 'universe.aotdGame',
    art: require('../../assets/aotd/backgrounds/neon-strip.jpg'),
  },
};

const UPCOMING: Record<UpcomingUniverse, TranslationKey> = {};

const SLIDES: readonly Slide[] = [
  ...UNIVERSE_IDS.map((id): Slide => ({ kind: 'playable', id, ...PLAYABLE[id] })),
  ...UPCOMING_UNIVERSES.map((id): Slide => ({ kind: 'upcoming', id, name: UPCOMING[id] })),
];

export default function UniverseScreen() {
  const { universe, setUniverse, games, t } = useApp();
  const [grid, setGrid] = useState({ width: 0, height: 0 });
  const tileWidth = Math.max(0, (grid.width - GAP * (COLUMNS - 1)) / COLUMNS);
  const tileHeight = Math.max(MIN_TILE_HEIGHT, (grid.height - GAP * (VISIBLE_ROWS - 1)) / VISIBLE_ROWS);

  const open = (id: UniverseId) => {
    setUniverse(id);
    router.push('/menu');
  };

  return (
    <View style={styles.screen}>
      {/* The scenery of the universe last played: all of them are in sight, none is singled out. */}
      <AppBackground universe={universe} />
      <Hazard universe={universe} stripes={48} />
      <SafeAreaView style={styles.content} edges={['left', 'right']}>
        <View style={styles.header}>
          {/* Two Texts side by side, not a nested one: some Android phones (system font or bold text settings)
              measure a nested span too narrow and cut "DECK" off. */}
          <View style={styles.titleRow} accessible accessibilityLabel="Zombie Deck">
            <Text style={styles.title}>ZOMBIE </Text>
            <Text style={[styles.title, styles.titleAccent]}>DECK</Text>
          </View>
          <Text style={styles.subtitle} accessibilityRole="header">
            {t('universe.title')}
          </Text>
          {/* What every universe shares: its own ways to play are the Variants in its menu. */}
          <View style={styles.tools}>
            <Pressable style={({ pressed }) => [styles.tool, pressed && PRESSED]} onPress={() => router.push('/options')} accessibilityRole="button">
              <Text style={styles.toolText}>{t('options.title')}</Text>
            </Pressable>
            <Pressable style={({ pressed }) => [styles.tool, pressed && PRESSED]} onPress={() => router.push('/about')} accessibilityRole="button">
              <Text style={styles.toolText}>{t('about.title')}</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          style={styles.grid}
          contentContainerStyle={styles.gridContent}
          onLayout={({ nativeEvent: { layout } }) => setGrid({ width: layout.width, height: layout.height })}
          showsVerticalScrollIndicator={false}
        >
          {grid.width > 0 &&
            SLIDES.map((slide) =>
              slide.kind === 'playable' ? (
                <Pressable
                  key={slide.id}
                  style={({ pressed }) => [styles.tile, { width: tileWidth, height: tileHeight }, pressed && PRESSED]}
                  onPress={() => open(slide.id)}
                  accessibilityRole="button"
                  accessibilityLabel={[t(slide.name), t(slide.detail), games[slide.id] !== null ? t('universe.inProgress') : '']
                    .filter(Boolean)
                    .join(', ')}
                >
                  {UNIVERSE_PORTRAITS[slide.id] ? (
                    <>
                      <Image source={UNIVERSE_PORTRAITS[slide.id]} style={styles.fill} resizeMode="cover" />
                      <View style={styles.heroes} />
                    </>
                  ) : (
                    <>
                      <Image source={slide.art} style={styles.fill} resizeMode="cover" />
                      <View style={styles.shade} />
                      <View style={styles.heroes}>
                        {UNIVERSES[slide.id].heroes.map((subject) => (
                          <View key={subject} style={styles.hero}>
                            <ZombieFigure subject={subject} backdrop plain />
                          </View>
                        ))}
                      </View>
                    </>
                  )}
                  <View style={styles.caption}>
                    {games[slide.id] !== null && (
                      <View style={styles.badge}>
                        <Text style={styles.badgeText} numberOfLines={1}>
                          {t('universe.inProgress')}
                        </Text>
                      </View>
                    )}
                    {/* One line: a long name ("Médiéval-fantastique") shrinks instead of breaking inside the word. */}
                    <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                      {t(slide.name)}
                    </Text>
                    <Text style={styles.detail} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                      {t(slide.detail)}
                    </Text>
                  </View>
                </Pressable>
              ) : (
                <View
                  key={slide.id}
                  style={[styles.tile, styles.upcoming, { width: tileWidth, height: tileHeight }]}
                  accessible
                  accessibilityLabel={`${t(slide.name)}, ${t('universe.soon')}`}
                  accessibilityState={{ disabled: true }}
                >
                  <View style={styles.soon}>
                    <Text style={styles.soonText}>{t('universe.soon')}</Text>
                  </View>
                  <View style={styles.caption}>
                    <Text style={[styles.name, styles.upcomingName]} numberOfLines={1}>
                      {t(slide.name)}
                    </Text>
                  </View>
                </View>
              ),
            )}
        </ScrollView>
      </SafeAreaView>
      <Hazard universe={universe} stripes={48} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, paddingVertical: 8, paddingHorizontal: 16, gap: 8 },
  header: { alignItems: 'center' },
  tools: { position: 'absolute', top: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tool: { backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  toolText: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
  titleRow: { flexDirection: 'row' },
  title: { color: '#fff0ce', fontSize: 28, lineHeight: 32, fontWeight: '900', textShadowColor: '#171b19', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  titleAccent: { color: '#ffbf69' },
  subtitle: { color: '#fff0ce', fontSize: 14, fontWeight: '700', textTransform: 'uppercase' },
  grid: { flex: 1 },
  gridContent: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: {
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: CARD_COLORS.ink,
    backgroundColor: COLORS.surface,
    justifyContent: 'flex-end',
  },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  shade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(9, 14, 12, 0.35)' },
  heroes: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, padding: 6 },
  // Width over height 0.5, like the zombie illustrations.
  hero: { height: '100%', aspectRatio: 0.5, borderRadius: 6, overflow: 'hidden', borderWidth: 1.5, borderColor: CARD_COLORS.ink },
  caption: { paddingHorizontal: 8, paddingVertical: 6, backgroundColor: 'rgba(9, 14, 12, 0.72)' },
  name: { color: '#ffffff', fontSize: 16, fontWeight: '900', textTransform: 'uppercase' },
  detail: { color: '#fff0ce', fontSize: 11, fontWeight: '600' },
  badge: {
    // Astride the top edge of the caption, below the figures.
    position: 'absolute',
    top: -11,
    right: 6,
    maxWidth: '90%',
    backgroundColor: CARD_COLORS.rush.background,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { color: CARD_COLORS.ink, fontSize: 10, fontWeight: '900', textTransform: 'uppercase' },
  upcoming: { borderStyle: 'dashed', borderColor: COLORS.border, opacity: 0.75 },
  upcomingName: { color: COLORS.muted },
  soon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  soonText: { color: COLORS.muted, fontSize: 14, fontWeight: '800', textTransform: 'uppercase' },
});
