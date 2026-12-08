import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import {
  Image,
  type ImageSourcePropType,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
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

const GAP = 16;
/** A universe card never grows wider than this, so a tablet still shows its neighbours. */
const MAX_CARD_WIDTH = 420;
/** ms between scroll events, about one per frame (iOS only; Android ignores it). */
const SCROLL_EVENT_THROTTLE = 16;
/** Share of the screen width one card takes: the next one peeks in, which tells the row scrolls. */
const CARD_SHARE = 0.46;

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
    name: 'universe.fantasy', detail: 'universe.fantasyGame',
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
    art: require('../../assets/nold/backgrounds/night-field.jpg'),  },
};

const UPCOMING: Record<UpcomingUniverse, TranslationKey> = {};

const SLIDES: readonly Slide[] = [
  ...UNIVERSE_IDS.map((id): Slide => ({ kind: 'playable', id, ...PLAYABLE[id] })),
  ...UPCOMING_UNIVERSES.map((id): Slide => ({ kind: 'upcoming', id, name: UPCOMING[id] })),
];

export default function UniverseScreen() {
  const { universe, setUniverse, games, t } = useApp();
  const window = useWindowDimensions();
  const cardWidth = Math.min(MAX_CARD_WIDTH, Math.round(window.width * CARD_SHARE));
  const interval = cardWidth + GAP;
  // Lets the first and last card sit centred.
  const inset = Math.max(0, (window.width - cardWidth) / 2);
  const startIndex = Math.max(0, SLIDES.findIndex((slide) => slide.id === universe));
  const [index, setIndex] = useState(startIndex);
  // The scenery follows the focused card; on a "soon" card it keeps the last universe shown.
  const focused = SLIDES[index];
  const [scenery, setScenery] = useState<UniverseId>(universe);
  if (focused.kind === 'playable' && focused.id !== scenery) setScenery(focused.id);

  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const placed = useRef(false);

  // react-native-web ignores `contentOffset` and never fires momentum events: place the row by hand once it is laid out.
  const placeOnWeb = () => {
    if (Platform.OS !== 'web' || placed.current) return;
    placed.current = true;
    scroller.current?.scrollTo({ x: startIndex * interval, y: 0, animated: false });
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.min(SLIDES.length - 1, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / interval))));

  const open = (id: UniverseId) => {
    setUniverse(id);
    router.push('/menu');
  };

  return (
    <View style={styles.screen}>
      <AppBackground universe={scenery} />
      <Hazard universe={scenery} stripes={48} />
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
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={interval}
          decelerationRate="fast"
          ref={scroller}
          contentOffset={{ x: startIndex * interval, y: 0 }}
          onContentSizeChange={placeOnWeb}
          scrollEventThrottle={SCROLL_EVENT_THROTTLE}
          onScroll={onScroll}
          contentContainerStyle={[styles.row, { paddingHorizontal: inset }]}
          style={styles.carousel}
        >
          {SLIDES.map((slide) =>
            slide.kind === 'playable' ? (
              <Pressable
                key={slide.id}
                style={({ pressed }) => [styles.card, { width: cardWidth }, pressed && PRESSED]}
                onPress={() => open(slide.id)}
                accessibilityRole="button"
                accessibilityLabel={[t(slide.name), t(slide.detail), games[slide.id] !== null ? t('universe.inProgress') : '']
                  .filter(Boolean)
                  .join(', ')}
              >
                {UNIVERSE_PORTRAITS[slide.id] ? (
                  <>
                    <Image source={UNIVERSE_PORTRAITS[slide.id]} style={styles.portrait} resizeMode="cover" />
                    <View style={styles.heroes} />
                  </>
                ) : (
                  <>
                    <Image source={slide.art} style={StyleSheet.absoluteFill} resizeMode="cover" />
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
                <View style={[styles.caption, styles.captionRow]}>
                  <View style={styles.captionText}>
                    {/* One line: a long name ("Médiéval-fantastique") shrinks instead of breaking inside the word. */}
                    <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
                      {t(slide.name)}
                    </Text>
                    <Text style={styles.detail}>{t(slide.detail)}</Text>
                  </View>
                  {games[slide.id] !== null && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{t('universe.inProgress')}</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            ) : (
              <View
                key={slide.id}
                style={[styles.card, styles.upcoming, { width: cardWidth }]}
                accessible
                accessibilityLabel={`${t(slide.name)}, ${t('universe.soon')}`}
                accessibilityState={{ disabled: true }}
              >
                <View style={styles.soon}>
                  <Text style={styles.soonText}>{t('universe.soon')}</Text>
                </View>
                <View style={styles.caption}>
                  <Text style={[styles.name, styles.upcomingName]}>{t(slide.name)}</Text>
                </View>
              </View>
            ),
          )}
        </ScrollView>

        {SLIDES.length > 1 && (
          <View style={styles.dots} accessible={false} importantForAccessibility="no-hide-descendants">
            {SLIDES.map((slide, i) => (
              <View key={slide.id} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>
        )}
      </SafeAreaView>
      <Hazard universe={scenery} stripes={48} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1, paddingVertical: 8, gap: 8 },
  header: { alignItems: 'center' },
  titleRow: { flexDirection: 'row' },
  title: { color: '#fff0ce', fontSize: 28, lineHeight: 32, fontWeight: '900', textShadowColor: '#171b19', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  titleAccent: { color: '#ffbf69' },
  subtitle: { color: '#fff0ce', fontSize: 14, fontWeight: '700', textTransform: 'uppercase' },
  carousel: { flex: 1 },
  row: { gap: GAP, alignItems: 'stretch' },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: CARD_COLORS.ink,
    backgroundColor: COLORS.surface,
    justifyContent: 'flex-end',
  },
  shade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(9, 14, 12, 0.35)' },
  portrait: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  heroes: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 12 },
  // Width over height 0.5, like the zombie illustrations.
  hero: { height: '100%', aspectRatio: 0.5, borderRadius: 8, overflow: 'hidden', borderWidth: 2, borderColor: CARD_COLORS.ink },
  caption: { padding: 14, backgroundColor: 'rgba(9, 14, 12, 0.72)' },
  name: { color: '#ffffff', fontSize: 22, fontWeight: '900', textTransform: 'uppercase' },
  detail: { color: '#fff0ce', fontSize: 13, fontWeight: '600', marginTop: 2 },
  captionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  captionText: { flex: 1 },
  badge: {
    backgroundColor: CARD_COLORS.rush.background,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: { color: CARD_COLORS.ink, fontSize: 12, fontWeight: '900', textTransform: 'uppercase' },
  upcoming: { borderStyle: 'dashed', borderColor: COLORS.border, opacity: 0.75 },
  upcomingName: { color: COLORS.muted },
  soon: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  soonText: { color: COLORS.muted, fontSize: 16, fontWeight: '800', textTransform: 'uppercase' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, paddingBottom: 2 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { backgroundColor: COLORS.text },
});
