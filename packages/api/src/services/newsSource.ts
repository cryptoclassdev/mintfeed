import type { NewsCategory } from '@mintfeed/shared';

interface CryptoPanicResult {
  title: string;
  url: string;
  source: { title: string };
  published_at: string;
  currencies?: Array<{ code: string }>;
}

interface CryptoPanicResponse {
  results: CryptoPanicResult[];
  next?: string;
}

function inferCategory(result: CryptoPanicResult): NewsCategory {
  const title = result.title.toLowerCase();
  const currencies = result.currencies?.map((c) => c.code.toUpperCase()) ?? [];

  if (currencies.includes('BTC') || title.includes('bitcoin')) return 'BTC';
  if (currencies.includes('ETH') || title.includes('ethereum')) return 'ETH';
  if (title.includes('nft') || title.includes('opensea')) return 'NFT';
  if (title.includes('regulation') || title.includes('sec') || title.includes('law')) return 'Regulation';
  if (title.includes('ai') || title.includes('artificial intelligence')) return 'AI';
  if (title.includes('defi') || title.includes('swap') || title.includes('yield')) return 'DeFi';
  return 'BTC';
}

export async function fetchCryptoNews(apiKey: string): Promise<Array<{
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  category: NewsCategory;
}>> {
  const response = await fetch(
    `https://cryptopanic.com/api/free/v1/posts/?auth_token=${apiKey}&public=true&kind=news`
  );

  if (!response.ok) {
    throw new Error(`CryptoPanic API error: ${response.status}`);
  }

  const data: CryptoPanicResponse = await response.json();

  return data.results.map((result) => ({
    title: result.title,
    url: result.url,
    source: result.source.title,
    publishedAt: result.published_at,
    category: inferCategory(result),
  }));
}
