import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBackground } from '@/components/app-background';
import { Choices, settingsStyles as styles, SwitchRow } from '@/components/settings';
import { type CardDisplay, useApp, type ZoneDisplay } from '@/game/store';
import { LANGUAGE_NAMES, type Language, type TranslationKey } from '@/i18n/translations';

const CARD_DISPLAYS: { value: CardDisplay; label: TranslationKey }[] = [
  { value: 'all', label: 'options.displayAll' },
  { value: 'current', label: 'options.displayCurrent' },
];

const ZONE_DISPLAYS: { value: ZoneDisplay; label: TranslationKey }[] = [
  { value: 'row', label: 'options.zoneRow' },
  { value: 'sequence', label: 'options.zoneSequence' },
];

const LANGUAGES = (Object.keys(LANGUAGE_NAMES) as Language[]).map((code) => ({
  value: code,
  label: LANGUAGE_NAMES[code],
}));

/** The settings of every universe, reached from the universe grid; each universe's own are its Variants. */
export default function OptionsScreen() {
  const {
    universe,
    language,
    setLanguage,
    cardDisplay,
    setCardDisplay,
    haptics,
    setHaptics,
    abominationShare,
    setAbominationShare,
    zoneDisplay,
    setZoneDisplay,
    t,
  } = useApp();

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <AppBackground universe={universe} />
      <ScrollView contentContainerStyle={styles.columns}>
        <View style={styles.column}>
          <Text style={styles.heading}>{t('options.language')}</Text>
          <Choices options={LANGUAGES} selected={language} onSelect={setLanguage} />
          <Text style={styles.heading}>{t('options.haptics')}</Text>
          <SwitchRow label={t('options.hapticsDetail')} value={haptics} onChange={setHaptics} />
          <Text style={styles.heading}>{t('options.abominationShare')}</Text>
          <SwitchRow label={t('options.abominationShareDetail')} value={abominationShare} onChange={setAbominationShare} />
        </View>

        <View style={styles.column}>
          <Text style={styles.heading}>{t('options.cardDisplay')}</Text>
          <Choices
            options={CARD_DISPLAYS.map(({ value, label }) => ({ value, label: t(label) }))}
            selected={cardDisplay}
            onSelect={setCardDisplay}
          />
          <Text style={styles.heading}>{t('options.zoneDisplay')}</Text>
          <Choices
            options={ZONE_DISPLAYS.map(({ value, label }) => ({ value, label: t(label) }))}
            selected={zoneDisplay}
            onSelect={setZoneDisplay}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
