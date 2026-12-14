import { memo, type ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';

import { AOTD_COLORS, CARD_COLORS, CLASSIC_COLORS, INVADER_COLORS, MARVEL_COLORS, NOLD_COLORS, WESTERN_COLORS } from '@/theme';
import type { UniverseId } from '@/game/types';

export const Hazard = memo(function Hazard({ universe, stripes }: { universe: UniverseId; stripes: number }) {
  return BORDERS[universe](stripes);
});

const comicBorder = (stripes: number) => (
  <View style={styles.comic} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {Array.from({ length: stripes }, (_, index) => (
      <View key={index} style={[styles.stripe, { backgroundColor: index % ALERT_EVERY === ALERT_EVERY - 1 ? MARVEL_COLORS.hazardAlert : MARVEL_COLORS.hazardStripe }]} />
    ))}
  </View>
);

const BORDERS: Record<UniverseId, (stripes: number) => ReactElement> = {
  fantasy: () => (
    <View style={styles.medieval} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.ornament}><View style={styles.diamond} /><View style={styles.smallDiamond} /></View>
      <View style={styles.goldThread} />
      <View style={styles.ornament}><View style={styles.smallDiamond} /><View style={styles.diamond} /></View>
    </View>
  ),
  invader: (stripes) => (
    <View style={styles.scifi} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: stripes }, (_, index) => (
        <View key={index} style={[styles.stripe, { backgroundColor: index % ALERT_EVERY === ALERT_EVERY - 1 ? INVADER_COLORS.hazardAlert : INVADER_COLORS.hazardStripe }]} />
      ))}
    </View>
  ),
  western: (stripes) => (
    <View style={styles.western} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: stripes }, (_, index) => (
        <View key={index} style={[styles.stripe, { backgroundColor: index % ALERT_EVERY === ALERT_EVERY - 1 ? WESTERN_COLORS.hazardAlert : WESTERN_COLORS.hazardStripe }]} />
      ))}
    </View>
  ),
  marvelZombie: comicBorder,
  marvelHero: comicBorder,
  classic: (stripes) => (
    <View style={styles.classic} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: stripes }, (_, index) => (
        <View key={index} style={[styles.stripe, { backgroundColor: index % ALERT_EVERY === ALERT_EVERY - 1 ? CLASSIC_COLORS.hazardAlert : CLASSIC_COLORS.hazardStripe }]} />
      ))}
    </View>
  ),
  nold: (stripes) => (
    <View style={styles.nold} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: stripes }, (_, index) => (
        <View key={index} style={[styles.stripe, { backgroundColor: index % ALERT_EVERY === ALERT_EVERY - 1 ? NOLD_COLORS.hazardAlert : NOLD_COLORS.hazardStripe }]} />
      ))}
    </View>
  ),
  aotd: (stripes) => (
    <View style={styles.aotd} pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: stripes }, (_, index) => (
        <View key={index} style={[styles.stripe, { backgroundColor: index % ALERT_EVERY === ALERT_EVERY - 1 ? AOTD_COLORS.hazardAlert : AOTD_COLORS.hazardStripe }]} />
      ))}
    </View>
  ),
  modern: (stripes) => (
    <View style={styles.hazard}>
      {Array.from({ length: stripes }, (_, index) => <View key={index} style={styles.stripe} />)}
    </View>
  ),
};

const ALERT_EVERY = 4;

const styles = StyleSheet.create({
  western: { height: 18, flexDirection: 'row', overflow: 'hidden', backgroundColor: WESTERN_COLORS.hazardBase },
  classic: { height: 18, flexDirection: 'row', overflow: 'hidden', backgroundColor: CLASSIC_COLORS.hazardBase },
  nold: { height: 18, flexDirection: 'row', overflow: 'hidden', backgroundColor: NOLD_COLORS.hazardBase },
  aotd: { height: 18, flexDirection: 'row', overflow: 'hidden', backgroundColor: AOTD_COLORS.hazardBase },
  comic: { height: 18, flexDirection: 'row', overflow: 'hidden', backgroundColor: MARVEL_COLORS.hazardBase },
  scifi: { height: 18, flexDirection: 'row', overflow: 'hidden', backgroundColor: INVADER_COLORS.hazardBase },
  medieval: {
    height: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 22,
    backgroundColor: '#571c20',
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#a77e3b',
    overflow: 'hidden',
  },
  goldThread: { flex: 1, height: 1, backgroundColor: '#a77e3b', opacity: 0.65 },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  diamond: { width: 7, height: 7, borderWidth: 1, borderColor: '#d1ae68', transform: [{ rotate: '45deg' }] },
  smallDiamond: { width: 3, height: 3, backgroundColor: '#a77e3b', transform: [{ rotate: '45deg' }] },
  hazard: { height: 18, flexDirection: 'row', overflow: 'hidden', backgroundColor: CARD_COLORS.rush.background },
  stripe: { flex: 1, marginHorizontal: 6, backgroundColor: CARD_COLORS.back, transform: [{ skewX: '-30deg' }] },
});
