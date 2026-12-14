import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBackground } from '@/components/app-background';
import { Choices, settingsStyles as styles, SwitchRow } from '@/components/settings';
import { CLASSIC_MIXES } from '@/data/classic';
import { UNIVERSES } from '@/data/universes';
import { useApp } from '@/game/store';
import type { DeckParts, UniverseId } from '@/game/types';
import type { TranslationKey } from '@/i18n/translations';

const DECK_PARTS: {
  part: keyof DeckParts;
  label: Partial<Record<UniverseId, TranslationKey>> & { modern: TranslationKey };
  detail: Partial<Record<UniverseId, TranslationKey>> & { modern: TranslationKey };
}[] = [
  {
    part: 'easy',
    label: { modern: 'options.easy' },
    detail: { modern: 'options.easyDetail', invader: 'options.easyDetailInvader', nold: 'options.easyDetailNold' },
  },
  {
    part: 'hard',
    label: { modern: 'options.hard' },
    detail: { modern: 'options.hardDetail', invader: 'options.hardDetailInvader', nold: 'options.hardDetailNold' },
  },
  {
    part: 'extra',
    label: { modern: 'options.extra', nold: 'options.extraNold' },
    detail: { modern: 'options.extraDetail', invader: 'options.extraDetailInvader', nold: 'options.extraDetailNold' },
  },
];

// Switching off the last of easy/hard switches the other on.
function switchPart(parts: DeckParts, part: keyof DeckParts, on: boolean): DeckParts {
  const next = { ...parts, [part]: on };
  if (part === 'easy' && !on && !next.hard) next.hard = true;
  if (part === 'hard' && !on && !next.easy) next.easy = true;
  return next;
}

/** The universe's own ways to play: part of its deck left out, a difficulty mix, a PariZ token. */
export default function VariantsScreen() {
  const { universe } = useApp();
  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <AppBackground universe={universe} />
      <ScrollView contentContainerStyle={styles.columns}>
        <View style={styles.column}>
          {UNIVERSES[universe].deckParts && <DeckPartsOptions universe={universe} />}
          {universe === 'classic' && <ClassicMixOptions />}
        </View>
        {universe === 'modern' && (
          <View style={styles.column}>
            <GuillotineOption />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DeckPartsOptions({ universe }: { universe: UniverseId }) {
  const { deckParts, setDeckParts, t } = useApp();
  return (
    <>
      <Text style={styles.heading}>{t('options.deck')}</Text>
      {DECK_PARTS.map(({ part, label, detail }) => (
        <SwitchRow
          key={part}
          label={t(label[universe] ?? label.modern)}
          detail={t(detail[universe] ?? detail.modern)}
          value={deckParts[part]}
          onChange={(on) => setDeckParts(switchPart(deckParts, part, on))}
        />
      ))}
      {universe !== 'nold' && (
        <Text style={styles.muted}>{t(universe === 'invader' ? 'options.deckHintInvader' : 'options.deckHint')}</Text>
      )}
    </>
  );
}

/** The Season 1 combinations CMON suggests to set the difficulty of a Classic game. */
function ClassicMixOptions() {
  const { classicMix, setClassicMix, t } = useApp();
  return (
    <>
      <Text style={styles.heading}>{t('options.classicMix')}</Text>
      <Choices
        options={CLASSIC_MIXES.map((mix) => ({ value: mix, label: t(`classic.mix.${mix}`) }))}
        selected={classicMix}
        onSelect={setClassicMix}
      />
      <Text style={styles.rowDetail}>{t(`classic.mix.${classicMix}Detail`)}</Text>
      <Text style={styles.muted}>{t('options.classicMixHint')}</Text>
    </>
  );
}

/** PariZ: the Guillotine Spawn token, switched on in the game while Zombie Marie Antoinette is on the board. */
function GuillotineOption() {
  const { guillotine, setGuillotine, t } = useApp();
  return (
    <>
      <Text style={styles.heading}>{t('variants.pariz')}</Text>
      <SwitchRow label={t('variants.guillotine')} detail={t('variants.guillotineDetail')} value={guillotine} onChange={setGuillotine} />
      <Text style={styles.muted}>{t('guillotine.rule')}</Text>
      <View style={pariz.art} accessible={false} importantForAccessibility="no-hide-descendants">
        <Image source={MARIE_ANTOINETTE} style={pariz.marie} />
        <Image source={GUILLOTINE_TOKEN} style={pariz.token} />
      </View>
    </>
  );
}

const PARIZ_ART_HEIGHT = 150;
const TOKEN_SCALE = 0.7;
// Width over height of the cut-outs.
const MARIE_RATIO = 419 / 572;
const TOKEN_RATIO = 355 / 390;
const PARIZ_ART_GAP = 16;
const PARIZ_ART_MARGIN = 12;
const MARIE_ANTOINETTE = require('../../assets/modern/zombies/marie-antoinette-official.png');
const GUILLOTINE_TOKEN = require('../../assets/modern/icons/guillotine-token.png');

const pariz = StyleSheet.create({
  art: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: PARIZ_ART_GAP, marginTop: PARIZ_ART_MARGIN },
  marie: { height: PARIZ_ART_HEIGHT, width: PARIZ_ART_HEIGHT * MARIE_RATIO, resizeMode: 'contain' },
  token: { height: PARIZ_ART_HEIGHT * TOKEN_SCALE, width: PARIZ_ART_HEIGHT * TOKEN_SCALE * TOKEN_RATIO, resizeMode: 'contain' },
});
