import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useApp } from '@/game/store';
import { COLORS } from '@/theme';

const ICON_SIZE = 56;

/**
 * The web app asking to be held sideways: the native app is locked in landscape, but a browser or an iOS home
 * screen app cannot lock it, and the screens are only laid out for landscape.
 */
export function LandscapeHint() {
  const { width, height } = useWindowDimensions();
  const { t } = useApp();
  if (Platform.OS !== 'web' || width >= height) return null;
  return (
    <View style={styles.veil} accessibilityRole="alert" accessibilityLabel={t('web.rotate')}>
      <Text style={styles.icon} importantForAccessibility="no">
        ⟳
      </Text>
      <Text style={styles.text}>{t('web.rotate')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  veil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 32,
  },
  icon: { color: COLORS.text, fontSize: ICON_SIZE },
  text: { color: COLORS.text, fontSize: 18, fontWeight: '700', textAlign: 'center' },
});
