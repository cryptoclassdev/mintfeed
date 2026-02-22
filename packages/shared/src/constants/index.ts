export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://192.168.29.106:3000';

export const SOLANA_CLUSTER = 'devnet' as const;
export const SOLANA_RPC_URL = 'https://api.devnet.solana.com';

export const NEWS_CATEGORIES = ['BTC', 'ETH', 'DeFi', 'NFT', 'Regulation', 'AI'] as const;

export const FEED_PAGE_SIZE = 10;
