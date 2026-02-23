import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  useWindowDimensions,
  Pressable,
  Linking,
} from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import type { NewsItem } from '@mintfeed/shared';

interface NewsCardProps {
  item: NewsItem;
}

export const NewsCard = React.memo(function NewsCard({ item }: NewsCardProps) {
  const { height: screenHeight } = useWindowDimensions();
  const imageHeight = screenHeight * 0.42;

  const handleReadMore = () => {
    Linking.openURL(item.url);
  };

  const timeAgo = getTimeAgo(item.publishedAt);

  return (
    <View style={[styles.card, { height: screenHeight }]}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.imageUrl }}
          style={[styles.image, { height: imageHeight }]}
          resizeMode="cover"
        />
        <View style={[styles.imageGradient, { height: imageHeight * 0.4, top: imageHeight * 0.6 }]} />
      </View>

      <View style={styles.content}>
        <Text style={styles.meta} numberOfLines={1}>
          {item.source} · {timeAgo}
        </Text>

        <Text style={styles.headline} numberOfLines={3}>
          {item.title}
        </Text>

        <Text style={styles.summary} numberOfLines={5}>
          {item.summary}
        </Text>

        <Pressable onPress={handleReadMore} style={styles.readMoreButton}>
          <Text style={styles.readMoreText}>Read Full Article</Text>
        </Pressable>
      </View>
    </View>
  );
});

function getTimeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    backgroundColor: colors.card,
  },
  imageGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    // Gradient simulated via overlapping views — on native use LinearGradient if available
    // For now, a semi-transparent overlay at the bottom of the image
    borderTopWidth: 0,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.cardPaddingH,
    paddingTop: spacing.lg,
    gap: 12,
  },
  meta: {
    ...typography.caption,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headline: {
    ...typography.headline,
    color: colors.textPrimary,
    fontSize: 24,
    lineHeight: 32,
  },
  summary: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  readMoreButton: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  readMoreText: {
    ...typography.label,
    color: colors.primary,
  },
});
