import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CARD_COLORS } from '@/theme';
import type { UniverseId } from '@/game/types';

const CARD_BACKS: Record<UniverseId, number> = {
  modern: require('../../assets/modern/cards/back-spawn.jpg'),
  fantasy: require('../../assets/fantasy/cards/back-spawn.jpg'),
  invader: require('../../assets/invader/cards/back-invader.jpg'),
  western: require('../../assets/western/cards/back-western.jpg'),
  marvelZombie: require('../../assets/marvel/zombie-mode/cards/back.jpg'),
  marvelHero: require('../../assets/marvel/hero-mode/cards/back.jpg'),
  classic: require('../../assets/classic/cards/back-classic.jpg'),
  nold: require('../../assets/nold/cards/back.jpg'),
  aotd: require('../../assets/aotd/cards/back.jpg'),
};

/** Card width the badge was drawn for; it scales with the card. */
const DESIGN_WIDTH = 230;

/** `note`: a line shown at the bottom of the deck and read after its label (the Abominations left in it). */
export function CardBack(props: { count: number; label: string; width: number; universe: UniverseId; onPress: () => void; note?: string }) {
  const s = Math.max(0.5, props.width / DESIGN_WIDTH);
  return (
    <Pressable
      style={({ pressed }) => [styles.pile, pressed && styles.pressed]}
      onPress={props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.note ? `${props.label}. ${props.note}` : props.label}
    >
      <View style={[styles.edge, styles.edgeFar]} />
      <View style={[styles.edge, styles.edgeNear]} />
      <View style={styles.back}>
        <Image source={CARD_BACKS[props.universe]} style={styles.image} resizeMode="cover" />
        <View
          style={[
            styles.badge,
            { top: 8 * s, right: 8 * s, minWidth: 36 * s, paddingHorizontal: 8 * s, paddingVertical: 2 * s, borderRadius: 6 * s },
          ]}
        >
          <Text style={[styles.count, { fontSize: 16 * s }]}>{props.count}</Text>
        </View>
        {!!props.note && (
          <View style={[styles.note, { bottom: 8 * s, left: 8 * s, right: 8 * s, paddingHorizontal: 6 * s, paddingVertical: 3 * s, borderRadius: 6 * s }]}>
            <Text style={[styles.noteText, { fontSize: 12 * s }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {props.note}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pile: { flex: 1, marginRight: 6, marginBottom: 6 },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  edge: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 12, backgroundColor: '#3a372c', borderWidth: 1, borderColor: '#000000' },
  edgeFar: { transform: [{ translateX: 6 }, { translateY: 6 }] },
  edgeNear: { transform: [{ translateX: 3 }, { translateY: 3 }] },
  back: { flex: 1, borderRadius: 12, overflow: 'hidden', backgroundColor: CARD_COLORS.back },
  image: { width: '100%', height: '100%' },
  badge: { position: 'absolute', alignItems: 'center', backgroundColor: CARD_COLORS.back, borderWidth: 2, borderColor: CARD_COLORS.rush.background },
  count: { color: '#ffffff', fontWeight: '900' },
  note: { position: 'absolute', alignItems: 'center', backgroundColor: CARD_COLORS.back, borderWidth: 2, borderColor: CARD_COLORS.rush.background },
  noteText: { color: '#ffffff', fontWeight: '800' },
});
