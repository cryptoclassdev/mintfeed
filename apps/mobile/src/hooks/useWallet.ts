import { useMobileWallet } from '@wallet-ui/react-native-web3js';
import { useState, useCallback } from 'react';
import type { WalletState } from '@mintfeed/shared';

export function useWallet() {
  const mobileWallet = useMobileWallet();
  const [walletState, setWalletState] = useState<WalletState>({
    connected: false,
    publicKey: null,
  });

  const connect = useCallback(async () => {
    try {
      const account = await mobileWallet.connect();
      setWalletState({
        connected: true,
        publicKey: account.address,
        label: account.label,
      });
    } catch (error) {
      console.error('Wallet connect failed:', error);
    }
  }, [mobileWallet]);

  const disconnect = useCallback(async () => {
    try {
      await mobileWallet.disconnect();
      setWalletState({ connected: false, publicKey: null });
    } catch (error) {
      console.error('Wallet disconnect failed:', error);
    }
  }, [mobileWallet]);

  return {
    ...walletState,
    connect,
    disconnect,
  };
}
