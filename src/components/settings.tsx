import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { COLORS, PRESSED } from '@/theme';

/** One choice among a few, each a button: the Options and Variants screens. */
export function Choices<T extends string>(props: {
  options: { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <View style={settingsStyles.choices}>
      {props.options.map(({ value, label }) => (
        <Pressable
          key={value}
          style={({ pressed }) => [settingsStyles.choice, value === props.selected && settingsStyles.choiceActive, pressed && PRESSED]}
          onPress={() => props.onSelect(value)}
          accessibilityRole="button"
          accessibilityState={{ selected: value === props.selected }}
        >
          <Text style={[settingsStyles.rowText, settingsStyles.centred]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** A setting switched on or off, with an optional line under its label. */
export function SwitchRow(props: { label: string; detail?: string; value: boolean; onChange: (on: boolean) => void }) {
  return (
    <View style={settingsStyles.row}>
      <View style={settingsStyles.rowLabel}>
        <Text style={settingsStyles.rowText}>{props.label}</Text>
        {props.detail && <Text style={settingsStyles.rowDetail}>{props.detail}</Text>}
      </View>
      <Switch value={props.value} onValueChange={props.onChange} accessibilityLabel={props.label} />
    </View>
  );
}

export const settingsStyles = StyleSheet.create({
  screen: { flex: 1 },
  // No flex: grows with the taller column so the page scrolls as a whole.
  columns: { flexDirection: 'row', alignItems: 'flex-start', padding: 12, gap: 16 },
  column: { flex: 1, gap: 8 },
  heading: { color: COLORS.muted, fontSize: 14, fontWeight: '700', textTransform: 'uppercase' },
  muted: { color: COLORS.muted, fontSize: 14 },
  row: {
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
  rowDetail: { color: COLORS.muted, fontSize: 12 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    flexGrow: 1,
    flexBasis: '40%',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  choiceActive: { borderColor: COLORS.text },
  centred: { textAlign: 'center' },
});
