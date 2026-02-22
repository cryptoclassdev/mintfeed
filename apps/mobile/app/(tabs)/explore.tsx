import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { NewsCard } from '@mintfeed/ui';
import { colors, typography, spacing } from '@mintfeed/ui';
import { NEWS_CATEGORIES } from '@mintfeed/shared';
import type { NewsCategory, NewsItem } from '@mintfeed/shared';
import { useFeedByCategory } from '../../src/hooks/useFeed';

function CategoryFilter({
  selected,
  onSelect,
}: {
  selected: NewsCategory;
  onSelect: (cat: NewsCategory) => void;
}) {
  const categoryColors: Record<NewsCategory, string> = {
    BTC: '#F7931A',
    ETH: '#627EEA',
    DeFi: '#00F5A0',
    NFT: '#FF6B6B',
    Regulation: '#FFD93D',
    AI: '#7B61FF',
  };

  return (
    <View style={filterStyles.container}>
      {NEWS_CATEGORIES.map((cat) => (
        <Pressable
          key={cat}
          onPress={() => onSelect(cat as NewsCategory)}
          style={[
            filterStyles.pill,
            {
              backgroundColor:
                selected === cat
                  ? categoryColors[cat as NewsCategory]
                  : categoryColors[cat as NewsCategory] + '20',
            },
          ]}
        >
          <Text
            style={[
              filterStyles.text,
              { color: selected === cat ? '#0A0A0A' : categoryColors[cat as NewsCategory] },
            ]}
          >
            {cat}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const filterStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: spacing.cardPaddingH,
    paddingVertical: spacing.md,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  text: {
    ...typography.label,
  },
});

export default function ExploreScreen() {
  const [selected, setSelected] = useState<NewsCategory>('BTC');
  const { data, isLoading } = useFeedByCategory(selected);
  const insets = useSafeAreaInsets();

  const renderItem = useCallback(
    ({ item }: { item: NewsItem }) => <NewsCard item={item} />,
    []
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={styles.title}>Explore</Text>
      </View>
      <CategoryFilter selected={selected} onSelect={setSelected} />
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlashList
          data={data?.items ?? []}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={600}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.cardPaddingH,
  },
  title: {
    ...typography.headline,
    color: colors.textPrimary,
    fontSize: 28,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
