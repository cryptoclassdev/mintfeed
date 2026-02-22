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
import { NewsCard } from '@mintfeed/ui';
import { colors } from '@mintfeed/ui';
import { useFeed } from '../../src/hooks/useFeed';
import type { NewsItem } from '@mintfeed/shared';

export default function FeedScreen() {
  const { height: screenHeight } = useWindowDimensions();
  const { items, isLoading, fetchNextPage, hasNextPage, refetch } = useFeed();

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
        <Text style={styles.loadingText}>Loading feed...</Text>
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
    marginTop: 16,
    color: colors.textSecondary,
    fontSize: 15,
  },
});
