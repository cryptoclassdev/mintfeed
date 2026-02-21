import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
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
      <TouchableOpacity onPress={onShare} style={styles.button}>
        <Text style={styles.icon}>↗</Text>
        <Text style={styles.label}>Share</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onBookmark} style={styles.button}>
        <Text style={styles.icon}>♡</Text>
        <Text style={styles.label}>Save</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onSource} style={styles.button}>
        <Text style={styles.icon}>◎</Text>
        <Text style={styles.label}>{sourceName ?? 'Source'}</Text>
      </TouchableOpacity>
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
