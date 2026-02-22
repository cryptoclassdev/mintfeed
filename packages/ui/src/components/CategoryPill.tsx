import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import type { NewsCategory } from '@mintfeed/shared';

interface CategoryPillProps {
  category: NewsCategory;
}

export function CategoryPill({ category }: CategoryPillProps) {
  return (
    <View style={[styles.pill, { backgroundColor: colors.category[category] + '20' }]}>
      <Text style={[styles.text, { color: colors.category[category] }]}>
        {category}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: spacing.categoryPillPadding * 2,
    paddingVertical: spacing.categoryPillPadding,
    borderRadius: 999,
    borderCurve: 'continuous',
    alignSelf: 'flex-start',
  },
  text: {
    ...typography.label,
  },
});
