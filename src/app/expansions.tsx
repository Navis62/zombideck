import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBackground } from '@/components/app-background';
import { type Boss, BOSS_RULES, presentSetIds } from '@/data/threat';
import { allExpansions, noExpansions, switchableSets, UNIVERSES, withCoreBox, withExclusiveMode } from '@/data/universes';
import { activeSetIds } from '@/game/engine';
import type { BossRule, CardSet } from '@/game/types';
import { useApp } from '@/game/store';
import type { TranslationKey } from '@/i18n/translations';
import { COLORS, PRESSED } from '@/theme';

export default function ExpansionsScreen() {
  const { universe, expansions, setExpansions, t } = useApp();
  const current = UNIVERSES[universe];
  const { optionalSets } = current;
  const allEnabled = switchableSets(current).filter((set) => !set.mode).every((set) => expansions.includes(set.id));
  const coreSets = optionalSets.filter((set) => set.core);
  const otherSets = optionalSets.filter((set) => !set.core);

  const boxes = (sets: readonly CardSet[], core: boolean) =>
    pairs(sets).map((pair) => (
      <View key={pair[0].id} style={styles.line}>
        {pair.map((set) => {
          const label = t(`set.${set.id}` as TranslationKey);
          return (
            <View key={set.id} style={styles.cell}>
              <View style={[styles.row, core && styles.coreRow]}>
                <View style={styles.rowLabel}>
                  <Text style={[styles.rowText, core && styles.coreText]}>{label}</Text>
                  {set.replaces && <Text style={styles.rowDetail}>{t('expansions.replaces')}</Text>}
                </View>
                <Switch
                  value={expansions.includes(set.id)}
                  // From the current list: two switches flipped before a render both count.
                  onValueChange={(on) =>
                    setExpansions((list) =>
                      withExclusiveMode(current, withCoreBox(current, [...list.filter((id) => id !== set.id), ...(on ? [set.id] : [])], set.id), on ? set.id : undefined),
                    )
                  }
                  accessibilityLabel={label}
                />
              </View>
            </View>
          );
        })}
        {/* An odd last set keeps the width of a column instead of stretching across. */}
        {pair.length === 1 && <View style={styles.cell} />}
      </View>
    ));

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <AppBackground universe={universe} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.muted, styles.hint]}>{t('expansions.hint')}</Text>
          <Pressable
            style={({ pressed }) => [styles.toggleAll, pressed && PRESSED]}
            onPress={() => setExpansions(allEnabled ? noExpansions(current, expansions) : allExpansions(current, expansions))}
            accessibilityRole="button"
          >
            <Text style={styles.toggleAllText}>
              {t(allEnabled ? 'expansions.deselectAll' : 'expansions.selectAll')}
            </Text>
          </Pressable>
        </View>
        {coreSets.length > 0 && <Text style={[styles.heading, styles.coreHeading]}>{t('expansions.coreBoxes')}</Text>}
        {boxes(coreSets, true)}
        {coreSets.length > 0 && otherSets.length > 0 && <Text style={styles.heading}>{t('expansions.title')}</Text>}
        {boxes(otherSets, false)}
        {!!current.bosses && current.bosses.abominations.length > 0 && <ThreatOptions />}
        {!!current.deckAbominations && <DeckAbominations bosses={current.deckAbominations} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const RULE_LABELS: Record<BossRule, { label: TranslationKey; detail: TranslationKey }> = {
  oneAtATime: { label: 'threat.oneAtATime', detail: 'threat.oneAtATimeDetail' },
  fest: { label: 'threat.fest', detail: 'threat.festDetail' },
};

function Choices<T extends string>(props: { options: readonly T[]; selected: T; label: (value: T) => string; onSelect: (value: T) => void }) {
  return (
    <View style={styles.choices}>
      {props.options.map((value) => (
        <Pressable
          key={value}
          style={({ pressed }) => [styles.choice, value === props.selected && styles.choiceActive, pressed && PRESSED]}
          onPress={() => props.onSelect(value)}
          accessibilityRole="button"
          accessibilityState={{ selected: value === props.selected }}
        >
          <Text style={styles.rowText}>{props.label(value)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Only for eras whose rulebooks deal bosses from decks of their own (see `threat.ts`).
function ThreatOptions() {
  const { universe, expansions, threat, setThreat, t } = useApp();
  // The same boxes the deck is built from: Fort Hendrix keeps the core box's bosses.
  const setIds = presentSetIds(UNIVERSES[universe].sets, activeSetIds(UNIVERSES[universe].sets, expansions));
  const decks = UNIVERSES[universe].bosses;
  const available = (bosses: readonly Boss[] = []) => bosses.filter((boss) => setIds.has(boss.setId));
  const abominations = available(decks?.abominations);
  const necromancers = available(decks?.necromancers);
  const necromancerListed = (decks?.necromancers.length ?? 0) > 0;
  const rules = decks?.rules ?? BOSS_RULES;

  return (
    <>
      <Text style={styles.heading}>{t('threat.rules')}</Text>
      {/* Modern has no Necromancers: its own sentence says the Abomination deck is the only one. */}
      <Text style={styles.muted}>{t(necromancerListed ? 'threat.deadMenTalesDetail' : 'threat.abominationDeckDetail')}</Text>
      {/* A single way to deal the bosses (Western has no Abomination Fest): nothing to choose, only its rule is said. */}
      {rules.length > 1 && (
        <Choices
          options={rules}
          selected={threat.bossRule}
          label={(rule) => t(RULE_LABELS[rule].label)}
          onSelect={(bossRule) => setThreat((current) => ({ ...current, bossRule }))}
        />
      )}
      <Text style={styles.muted}>{t(RULE_LABELS[threat.bossRule].detail)}</Text>
      <BossSwitches title={t('threat.abominations')} bosses={abominations} />
      <BossSwitches title={t('threat.necromancers')} bosses={necromancers} />
    </>
  );
}

// Abominations printed on the spawn cards (Invader, Classic): switching one off leaves its cards out of the next deck.
function DeckAbominations(props: { bosses: readonly Boss<string>[] }) {
  const { universe, expansions, t } = useApp();
  const setIds = new Set(activeSetIds(UNIVERSES[universe].sets, expansions));
  const bosses = props.bosses.filter((boss) => setIds.has(boss.setId));
  // The 1st edition names its zombies in its own terms ("Toxic Abomination" as printed then).
  const name = universe === 'classic' ? (zombie: string) => t(`classic.zombie.${zombie}.one` as TranslationKey) : undefined;
  return <BossSwitches title={t('threat.abominations')} detail={t('threat.deckAbominationsDetail')} bosses={bosses} name={name} />;
}

/**
 * A heading with a button that switches the whole list on or off, then one switch per boss, two per line;
 * a boss switched off goes in the `off` list of the universe's choices.
 */
function BossSwitches(props: { title: string; detail?: string; bosses: readonly Boss<string>[]; name?: (zombie: string) => string }) {
  const { threat, setThreat, t } = useApp();
  if (props.bosses.length === 0) return null;
  const listed = props.bosses.map((boss) => boss.zombie);
  const allOn = listed.every((zombie) => !threat.off.includes(zombie));
  const toggle = (zombies: readonly string[], on: boolean) =>
    setThreat((current) => {
      const others = current.off.filter((id) => !zombies.includes(id));
      return { ...current, off: on ? others : [...others, ...zombies] };
    });
  const toggleAllLabel = t(allOn ? 'expansions.deselectAll' : 'expansions.selectAll');

  const switches = pairs(props.bosses).map((pair) => (
    <View key={pair[0].zombie} style={styles.line}>
      {pair.map((boss) => {
        const label = props.name ? props.name(boss.zombie) : t(`zombie.${boss.zombie}.other` as TranslationKey);
        return (
          <View key={boss.zombie} style={styles.cell}>
            <View style={styles.row}>
              <View style={styles.rowLabel}>
                <Text style={styles.rowText}>{label}</Text>
              </View>
              <Switch value={!threat.off.includes(boss.zombie)} onValueChange={(on) => toggle([boss.zombie], on)} accessibilityLabel={label} />
            </View>
          </View>
        );
      })}
      {pair.length === 1 && <View style={styles.cell} />}
    </View>
  ));

  return (
    <>
      <View style={styles.sectionHeader}>
        <Text style={[styles.heading, styles.sectionTitle]}>{props.title}</Text>
        <Pressable
          style={({ pressed }) => [styles.toggleAll, styles.toggleAllSmall, pressed && PRESSED]}
          onPress={() => toggle(listed, !allOn)}
          accessibilityRole="button"
          accessibilityLabel={`${props.title}. ${toggleAllLabel}`}
        >
          <Text style={[styles.toggleAllText, styles.toggleAllSmallText]}>{toggleAllLabel}</Text>
        </Pressable>
      </View>
      {props.detail && <Text style={styles.muted}>{props.detail}</Text>}
      {switches}
    </>
  );
}

// Explicit lines, not a wrapping row: percentage widths in a wrapping row fall back to one column on Android.
function pairs<T>(items: readonly T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / 2) }, (_, i) => items.slice(i * 2, i * 2 + 2));
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 12, gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  hint: { flex: 1 },
  muted: { color: COLORS.muted, fontSize: 14 },
  line: { flexDirection: 'row', gap: 8 },
  // No padding on a cell: Yoga counts it as a minimum width and would widen an odd last set.
  cell: { flex: 1 },
  row: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  rowLabel: { flex: 1, paddingVertical: 8 },
  rowText: { color: COLORS.text, fontSize: 16 },
  coreRow: { borderWidth: 2, borderColor: COLORS.warning },
  coreText: { fontWeight: '800' },
  coreHeading: { color: COLORS.warning },
  rowDetail: { color: COLORS.muted, fontSize: 12 },
  heading: { color: COLORS.muted, fontSize: 14, fontWeight: '700', textTransform: 'uppercase', marginTop: 8 },
  choices: { flexDirection: 'row', gap: 8 },
  choice: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  choiceActive: { borderColor: COLORS.text },
  toggleAll: { alignItems: 'center', backgroundColor: COLORS.accent, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 16 },
  toggleAllText: { color: '#ffffff', fontSize: 16, fontWeight: '800', textTransform: 'uppercase' },
  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
  sectionTitle: { flex: 1 },
  toggleAllSmall: { paddingVertical: 6, marginTop: 8 },
  toggleAllSmallText: { fontSize: 14 },
});
