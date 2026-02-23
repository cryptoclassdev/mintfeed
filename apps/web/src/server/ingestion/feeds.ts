export interface FeedConfig {
  name: string;
  url: string;
  fallbackImage: string;
}

export const RSS_FEEDS: FeedConfig[] = [
  {
    name: 'CoinDesk',
    url: 'https://coindesk.com/arc/outboundfeeds/rss/',
    fallbackImage: 'https://www.coindesk.com/resizer/v2/https%3A%2F%2Fcoindesk.com%2Fstatic%2Fimages%2Flogos%2Fcoindesk-logo-192.png',
  },
  {
    name: 'Decrypt',
    url: 'https://decrypt.co/feed',
    fallbackImage: 'https://decrypt.co/wp-content/themes/flavor/assets/images/favicon-192x192.png',
  },
  {
    name: 'CoinTelegraph',
    url: 'https://cointelegraph.com/rss',
    fallbackImage: 'https://cointelegraph.com/assets/img/logo.svg',
  },
  {
    name: 'Blockworks',
    url: 'https://blockworks.co/feed',
    fallbackImage: 'https://blockworks.co/favicon.ico',
  },
  {
    name: 'The Block',
    url: 'https://www.theblock.co/rss.xml',
    fallbackImage: 'https://www.theblock.co/favicon.ico',
  },
  {
    name: 'Bitcoin Magazine',
    url: 'https://bitcoinmagazine.com/feed',
    fallbackImage: 'https://bitcoinmagazine.com/favicon.ico',
  },
  {
    name: 'CryptoSlate',
    url: 'https://cryptoslate.com/feed/',
    fallbackImage: 'https://cryptoslate.com/favicon.ico',
  },
  {
    name: 'Protos',
    url: 'https://protos.com/feed/',
    fallbackImage: 'https://protos.com/favicon.ico',
  },
];
