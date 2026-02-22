import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';

interface ActionBarProps {
  onShare?: () => void;
  onBookmark?: () => void;
  onSource?: () => void;
  sourceName?: string;
}

export function ActionBar({ onShare, onBookmark, onSource, sourceName }: ActionBarProps) {
  return (
    <View style={styles.container}>
      <Pressable onPress={onShare} style={styles.button}>
        <Text style={styles.icon}>↗</Text>
        <Text style={styles.label}>Share</Text>
      </Pressable>
      <Pressable onPress={onBookmark} style={styles.button}>
        <Text style={styles.icon}>♡</Text>
        <Text style={styles.label}>Save</Text>
      </Pressable>
      <Pressable onPress={onSource} style={styles.button}>
        <Text style={styles.icon}>◎</Text>
        <Text style={styles.label}>{sourceName ?? 'Source'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: spacing.actionBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.textSecondary + '20',
  },
  button: {
    alignItems: 'center',
    gap: 2,
  },
  icon: {
    fontSize: 20,
    color: colors.textPrimary,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
