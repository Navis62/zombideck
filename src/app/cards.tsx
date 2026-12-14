import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, FlatList, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBackground } from '@/components/app-background';
import { Button } from '@/components/button';
import { CardAnnounced, CardFace, cardLabel } from '@/components/card-face';
import { abominationShare, UNIVERSES } from '@/data/universes';
import { activeSetIds, ALL_PARTS, selectCards } from '@/game/engine';
import { AllLevels, useApp } from '@/game/store';
import type { CardSet, DangerLevel, ZombieCard } from '@/game/types';
import type { TranslationKey } from '@/i18n/translations';
import { COLORS, PRESSED } from '@/theme';

const CARD_RATIO = 63 / 88;
const CARD_WIDTH = 116;
const GAP = 10;
const PADDING = 12;
/** The enlarged card takes this share of the screen height. */
const ZOOM_HEIGHT = 0.86;

type Row = { key: string; set?: CardSet; cards: readonly ZombieCard[] };

/** The cards of the next deck, set by set: a tap takes one out of the deck or puts it back, a long press enlarges it. */
export default function CardsScreen() {
  const { universe, expansions, deckParts, removedCards: saved, setRemovedCards, game, t } = useApp();
  // Kept here while the cards are tapped and saved when the screen goes: a change of the app's shared state would
  // redraw every card face on screen at each tap, as they all read it.
  const [removedCards, setRemovedList] = useState(saved);
  const latest = useRef(removedCards);
  useEffect(() => {
    latest.current = removedCards;
  }, [removedCards]);
  useEffect(() => {
    const commit = () => setRemovedCards(latest.current);
    const subscription = AppState.addEventListener('change', (state) => state !== 'active' && commit());
    return () => {
      subscription.remove();
      commit();
    };
  }, [setRemovedCards]);
  const { sets, deckParts: hasDeckParts } = UNIVERSES[universe];
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [zoomed, setZoomed] = useState<ZombieCard | null>(null);
  // The list's own width: the safe area may take some of the screen's.
  const [listWidth, setListWidth] = useState(0);
  // Sets whose cards are hidden under their heading (all shown when the screen opens).
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const danger: DangerLevel = game?.danger ?? 'blue';

  const setIds = useMemo(() => activeSetIds(sets, expansions), [sets, expansions]);
  // The cards the expansions and the easy / hard options put in the next deck, before any is taken out.
  const candidates = useMemo(() => selectCards(sets, setIds, hasDeckParts ? deckParts : ALL_PARTS), [sets, setIds, hasDeckParts, deckParts]);
  const removed = useMemo(() => new Set(removedCards), [removedCards]);
  const kept = useMemo(() => candidates.filter((card) => !removed.has(card.id)), [candidates, removed]);
  const share = useMemo(() => abominationShare(kept.map((card) => card.id)), [kept]);

  // The list is first measured before the safe area insets apply (a camera cut-out): never wider than the space they leave.
  const width = Math.min(listWidth || Infinity, window.width - insets.left - insets.right);
  const columns = Math.max(1, Math.floor((width - 2 * PADDING + GAP) / (CARD_WIDTH + GAP)));
  const rows = useMemo(
    () =>
      sets
        .filter((set) => setIds.includes(set.id))
        .flatMap((set): Row[] => {
          const cards = candidates.filter((card) => card.setId === set.id);
          if (cards.length === 0) return [];
          if (folded.has(set.id)) return [{ key: set.id, set, cards }];
          const lines = Array.from({ length: Math.ceil(cards.length / columns) }, (_, i) => cards.slice(i * columns, (i + 1) * columns));
          return [{ key: set.id, set, cards }, ...lines.map((line, i) => ({ key: `${set.id}#${i}`, cards: line }))];
        }),
    [sets, setIds, candidates, columns, folded],
  );

  // From the current list: two taps before a render both count.
  const putBack = useCallback(
    (ids: readonly string[], back: boolean) =>
      setRemovedList((list) => {
        const out = new Set(ids);
        const others = list.filter((id) => !out.has(id));
        return back ? others : [...others, ...ids];
      }),
    [],
  );

  const fold = (setId: string) =>
    setFolded((current) => {
      const next = new Set(current);
      if (!next.delete(setId)) next.add(setId);
      return next;
    });

  const renderRow = ({ item }: { item: Row }) => {
    if (item.set) {
      const label = t(`set.${item.set.id}` as TranslationKey);
      const allIn = item.cards.every((card) => !removed.has(card.id));
      const toggleLabel = t(allIn ? 'expansions.deselectAll' : 'expansions.selectAll');
      const inDeck = item.cards.filter((card) => !removed.has(card.id)).length;
      const open = !folded.has(item.set.id);
      const title = `${label} · ${t('cards.kept', { n: inDeck, total: item.cards.length })}`;
      return (
        <View style={styles.setHeader}>
          <Pressable
            style={({ pressed }) => [styles.setFold, pressed && PRESSED]}
            onPress={() => fold(item.set!.id)}
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            accessibilityLabel={title}
          >
            <Text style={styles.setTitle}>
              {open ? '▾' : '▸'} {title}
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.toggleAll, pressed && PRESSED]}
            onPress={() => putBack(item.cards.map((card) => card.id), !allIn)}
            accessibilityRole="button"
            accessibilityLabel={`${label}. ${toggleLabel}`}
          >
            <Text style={styles.toggleAllText}>{toggleLabel}</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={styles.line}>
        {item.cards.map((card) => (
          <CardCell key={card.id} card={card} out={removed.has(card.id)} danger={danger} onToggle={putBack} onZoom={setZoomed} />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right', 'bottom']}>
      <AppBackground universe={universe} />
      <AllLevels>
        <View style={styles.header}>
          <View style={styles.summary}>
            <Text style={styles.count}>
              {t('cards.kept', { n: kept.length, total: candidates.length })}
              {share.count > 0 && ` · ${t('deck.abominationShare', { n: share.count, percent: share.percent })}`}
            </Text>
            <Text style={styles.hint}>{kept.length === 0 ? t('cards.empty') : t('cards.hint')}</Text>
          </View>
          {removedCards.length > 0 && <Button label={t('cards.reset')} onPress={() => setRemovedList([])} />}
        </View>
        <FlatList
          data={rows}
          keyExtractor={(row) => row.key}
          onLayout={({ nativeEvent: { layout } }) => setListWidth(layout.width)}
          renderItem={renderRow}
          contentContainerStyle={styles.list}
          initialNumToRender={4}
          maxToRenderPerBatch={3}
          windowSize={5}
          removeClippedSubviews
          extraData={removedCards}
        />
        {zoomed && (
          <Modal
            transparent
            animationType="fade"
            supportedOrientations={['landscape', 'landscape-left', 'landscape-right']}
            onRequestClose={() => setZoomed(null)}
            statusBarTranslucent
            navigationBarTranslucent
          >
            <Pressable style={styles.zoom} onPress={() => setZoomed(null)} accessibilityRole="button" accessibilityLabel={t('game.close')}>
              <AllLevels>
                <View style={{ width: window.height * ZOOM_HEIGHT * CARD_RATIO, aspectRatio: CARD_RATIO }}>
                  <CardAnnounced.Provider value>
                    <CardFace card={zoomed} danger={danger} width={window.height * ZOOM_HEIGHT * CARD_RATIO} />
                  </CardAnnounced.Provider>
                </View>
              </AllLevels>
            </Pressable>
          </Modal>
        )}
      </AllLevels>
    </SafeAreaView>
  );
}

/** One card of the list: drawn again only when it is taken out or put back. */
const CardCell = memo(function CardCell(props: {
  card: ZombieCard;
  out: boolean;
  danger: DangerLevel;
  onToggle: (ids: readonly string[], back: boolean) => void;
  onZoom: (card: ZombieCard) => void;
}) {
  const { card, out, danger, onToggle, onZoom } = props;
  const { t } = useApp();
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && PRESSED]}
      onPress={() => onToggle([card.id], out)}
      onLongPress={() => onZoom(card)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !out }}
      accessibilityLabel={cardLabel(card, danger, t)}
      accessibilityHint={t('cards.cardHint')}
    >
      <CardAnnounced.Provider value>
        <CardFace card={card} danger={danger} width={CARD_WIDTH} />
      </CardAnnounced.Provider>
      {out && (
        <View style={styles.veil}>
          <Text style={styles.removedText}>{t('cards.removed')}</Text>
        </View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: PADDING, paddingTop: PADDING },
  summary: { flex: 1 },
  count: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  hint: { color: COLORS.muted, fontSize: 13 },
  list: { padding: PADDING, gap: GAP },
  setHeader: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 },
  setFold: { flex: 1, paddingVertical: 8 },
  setTitle: { color: COLORS.muted, fontSize: 14, fontWeight: '700', textTransform: 'uppercase' },
  toggleAll: { backgroundColor: COLORS.accent, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 14 },
  toggleAllText: { color: COLORS.text, fontSize: 14, fontWeight: '800', textTransform: 'uppercase' },
  line: { flexDirection: 'row', gap: GAP },
  card: { width: CARD_WIDTH, aspectRatio: CARD_RATIO },
  veil: { ...StyleSheet.absoluteFill, backgroundColor: COLORS.removedVeil, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  removedText: { color: COLORS.text, fontSize: 15, fontWeight: '900', textTransform: 'uppercase' },
  zoom: { flex: 1, backgroundColor: COLORS.removedVeil, alignItems: 'center', justifyContent: 'center' },
});
