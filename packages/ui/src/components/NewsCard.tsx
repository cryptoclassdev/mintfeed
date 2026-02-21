import React from 'react';
import { View, Text, StyleSheet, Dimensions, Linking } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import { CategoryPill } from './CategoryPill';
import { ActionBar } from './ActionBar';
import type { NewsItem } from '@mintfeed/shared';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface NewsCardProps {
  item: NewsItem;
}

export function NewsCard({ item }: NewsCardProps) {
  const handleSource = () => {
    Linking.openURL(item.url);
  };

  const timeAgo = getTimeAgo(item.publishedAt);

  return (
    <View style={styles.card}>
      <View style={styles.content}>
        <CategoryPill category={item.category} />
        <Text style={styles.headline}>{item.title}</Text>
        <Text style={styles.summary}>{item.summary}</Text>
        <Text style={styles.meta}>
          {item.source} · {timeAgo}
        </Text>
      </View>
      <ActionBar onSource={handleSource} sourceName={item.source} />
    </View>
  );
}

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const styles = StyleSheet.create({
  card: {
    height: SCREEN_HEIGHT,
    backgroundColor: colors.card,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.cardPaddingH,
    gap: spacing.md,
  },
  headline: {
    ...typography.headline,
    color: colors.textPrimary,
  },
  summary: {
    ...typography.body,
    color: colors.textSecondary,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
