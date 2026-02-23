import React, { useCallback } from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  useWindowDimensions,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { NewsCard, colors } from '@mintfeed/ui';
import { useFeed } from '../../src/hooks/useFeed';
import type { NewsItem } from '@mintfeed/shared';

export default function FeedScreen() {
  const { height: screenHeight } = useWindowDimensions();
  const { items, isLoading, isError, fetchNextPage, hasNextPage, refetch } = useFeed();

  const renderItem = useCallback(
    ({ item }: { item: NewsItem }) => <NewsCard item={item} />,
    []
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage) fetchNextPage();
  }, [hasNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading news...</Text>
      </View>
    );
  }

  if (isError || items.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Failed to load news</Text>
        <Text style={styles.loadingText}>Pull down to retry</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlashList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        estimatedItemSize={screenHeight}
        pagingEnabled
        snapToInterval={screenHeight}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 15,
  },
  errorText: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
});
