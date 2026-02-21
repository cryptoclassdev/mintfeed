import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';

interface WalletButtonProps {
  connected: boolean;
  publicKey?: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function WalletButton({ connected, publicKey, onConnect, onDisconnect }: WalletButtonProps) {
  if (connected && publicKey) {
    const shortAddr = `${publicKey.slice(0, 4)}...${publicKey.slice(-4)}`;
    return (
      <View style={styles.connectedContainer}>
        <View style={styles.indicator} />
        <Text style={styles.address}>{shortAddr}</Text>
        <TouchableOpacity onPress={onDisconnect} style={styles.disconnectButton}>
          <Text style={styles.disconnectText}>Disconnect</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <TouchableOpacity onPress={onConnect} style={styles.connectButton}>
      <Text style={styles.connectText}>Connect Wallet</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  connectButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: 12,
    alignItems: 'center',
  },
  connectText: {
    ...typography.label,
    color: colors.background,
  },
  connectedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderRadius: 12,
    gap: spacing.sm,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  address: {
    ...typography.label,
    color: colors.textPrimary,
  },
  disconnectButton: {
    marginLeft: spacing.sm,
  },
  disconnectText: {
    ...typography.caption,
    color: colors.danger,
  },
});
