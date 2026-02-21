import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WalletButton } from '@mintfeed/ui';
import { colors, typography, spacing } from '@mintfeed/ui';
import { useWallet } from '../../src/hooks/useWallet';
import { SOLANA_CLUSTER } from '@mintfeed/shared';

export default function WalletScreen() {
  const { connected, publicKey, connect, disconnect } = useWallet();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Wallet</Text>
        <Text style={styles.subtitle}>
          Connect your Solana wallet to unlock future features like tipping and
          token-gated content.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>Network</Text>
          <Text style={styles.cardValue}>{SOLANA_CLUSTER}</Text>
        </View>

        {connected && publicKey && (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Address</Text>
            <Text style={styles.cardValue} numberOfLines={1}>
              {publicKey}
            </Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <WalletButton
            connected={connected}
            publicKey={publicKey}
            onConnect={connect}
            onDisconnect={disconnect}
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
    paddingTop: 80,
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
