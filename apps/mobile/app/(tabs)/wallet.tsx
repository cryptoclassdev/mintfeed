import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WalletButton } from '@mintfeed/ui';
import { colors, typography, spacing } from '@mintfeed/ui';
import { SOLANA_CLUSTER } from '@mintfeed/shared';

export default function WalletScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <View style={[styles.content, { paddingTop: insets.top + spacing.lg }]}>
        <Text style={styles.title}>Wallet</Text>
        <Text style={styles.subtitle}>
          Connect your Solana wallet to unlock future features like tipping and
          token-gated content.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Network</Text>
          <Text style={styles.cardValue}>{SOLANA_CLUSTER}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Status</Text>
          <Text style={styles.cardValue}>Coming soon — requires development build</Text>
        </View>

        <View style={styles.buttonContainer}>
          <WalletButton
            connected={false}
            publicKey={null}
            onConnect={() => {
              console.log('Wallet connection requires a development build');
            }}
            onDisconnect={() => {}}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.cardPaddingH,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  title: {
    ...typography.headline,
    color: colors.textPrimary,
    fontSize: 28,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: 12,
    gap: 4,
  },
  cardLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  cardValue: {
    ...typography.label,
    color: colors.textPrimary,
  },
  buttonContainer: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
});
