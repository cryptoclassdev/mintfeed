import type { NewsCategory } from '@mintfeed/shared';

export interface RawNewsItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  category: NewsCategory;
}

interface CoinGeckoTrendingResponse {
  coins: Array<{
    item: {
      id: string;
      name: string;
      symbol: string;
      market_cap_rank: number;
      data: {
        price: number;
        price_btc: string;
        price_change_percentage_24h: { usd: number };
        market_cap: string;
        total_volume: string;
      };
    };
  }>;
}

interface CoinGeckoMarketCoin {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  market_cap: number;
  price_change_percentage_24h: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  market_cap_rank: number;
}

function inferCategory(symbol: string, name: string): NewsCategory {
  const sym = symbol.toUpperCase();
  const n = name.toLowerCase();
  if (sym === 'BTC' || n.includes('bitcoin')) return 'BTC';
  if (sym === 'ETH' || n.includes('ethereum')) return 'ETH';
  if (n.includes('nft') || n.includes('ape') || n.includes('punk')) return 'NFT';
  if (n.includes('swap') || n.includes('aave') || n.includes('lido') || n.includes('uni')) return 'DeFi';
  if (n.includes('ai') || n.includes('render') || n.includes('fetch')) return 'AI';
  return 'DeFi';
}

export async function fetchCryptoNews(): Promise<RawNewsItem[]> {
  const [trendingRes, marketsRes] = await Promise.all([
    fetch('https://api.coingecko.com/api/v3/search/trending'),
    fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=15&page=1&sparkline=false&price_change_percentage=24h'),
  ]);

  if (!trendingRes.ok) throw new Error(`CoinGecko trending error: ${trendingRes.status}`);
  if (!marketsRes.ok) throw new Error(`CoinGecko markets error: ${marketsRes.status}`);

  const trending: CoinGeckoTrendingResponse = await trendingRes.json();
  const markets: CoinGeckoMarketCoin[] = await marketsRes.json();

  const items: RawNewsItem[] = [];
  const now = new Date();

  // Trending coins → news items
  for (const { item } of trending.coins.slice(0, 10)) {
    const change = item.data?.price_change_percentage_24h?.usd ?? 0;
    const direction = change >= 0 ? 'surges' : 'drops';
    items.push({
      title: `${item.name} (${item.symbol.toUpperCase()}) ${direction} ${Math.abs(change).toFixed(1)}% — Rank #${item.market_cap_rank} trending coin`,
      url: `https://www.coingecko.com/en/coins/${item.id}`,
      source: 'CoinGecko Trending',
      publishedAt: new Date(now.getTime() - items.length * 600000).toISOString(),
      category: inferCategory(item.symbol, item.name),
    });
  }

  // Top market movers → news items
  const movers = [...markets]
    .sort((a, b) => Math.abs(b.price_change_percentage_24h) - Math.abs(a.price_change_percentage_24h))
    .slice(0, 10);

  for (const coin of movers) {
    const change = coin.price_change_percentage_24h ?? 0;
    const direction = change >= 0 ? 'gains' : 'loses';
    const vol = (coin.total_volume / 1e9).toFixed(1);
    items.push({
      title: `${coin.name} ${direction} ${Math.abs(change).toFixed(1)}% at $${coin.current_price.toLocaleString()} — $${vol}B volume`,
      url: `https://www.coingecko.com/en/coins/${coin.id}`,
      source: 'CoinGecko Markets',
      publishedAt: new Date(now.getTime() - items.length * 600000).toISOString(),
      category: inferCategory(coin.symbol, coin.name),
    });
  }

  return items;
}
