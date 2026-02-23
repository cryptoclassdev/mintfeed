import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Linking,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { colors, typography, spacing } from '@mintfeed/ui';
import { useFeed } from '../../src/hooks/useFeed';
import type { NewsItem } from '@mintfeed/shared';

function CompactNewsCard({ item }: { item: NewsItem }) {
  const timeAgo = getTimeAgo(item.publishedAt);

  return (
    <Pressable
      onPress={() => Linking.openURL(item.url)}
      style={styles.compactCard}
    >
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.compactImage}
        resizeMode="cover"
      />
      <View style={styles.compactContent}>
        <Text style={styles.compactSource} numberOfLines={1}>
          {item.source} · {timeAgo}
        </Text>
        <Text style={styles.compactTitle} numberOfLines={3}>
          {item.title}
        </Text>
      </View>
    </Pressable>
  );
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function ExploreScreen() {
  const { items, isLoading } = useFeed();
  const insets = useSafeAreaInsets();

  const renderItem = useCallback(
    ({ item }: { item: NewsItem }) => <CompactNewsCard item={item} />,
    []
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={styles.title}>Explore</Text>
      </View>
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlashList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={120}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.md }}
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
    paddingBottom: spacing.md,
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
  compactCard: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    height: 100,
  },
  compactImage: {
    width: 100,
    height: 100,
    backgroundColor: colors.background,
  },
  compactContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    gap: 6,
  },
  compactSource: {
    ...typography.caption,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  compactTitle: {
    ...typography.label,
    color: colors.textPrimary,
    lineHeight: 20,
  },
});
