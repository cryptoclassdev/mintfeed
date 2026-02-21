export interface WalletState {
  connected: boolean;
  publicKey: string | null;
  label?: string;
}

export type WalletAction = 'connect' | 'disconnect';
