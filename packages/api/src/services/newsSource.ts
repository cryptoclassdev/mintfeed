import type { NewsItem } from '@mintfeed/shared';

interface CoinGeckoNewsItem {
  id: number;
  title: string;
  description: string;
  locale: string;
  author: string;
  url: string;
  crawled_at: number;
  created_at: number;
  updated_at: number;
  news_site: string;
  thumb_2x: string;
}

interface CoinGeckoNewsResponse {
  data: CoinGeckoNewsItem[];
  count: number;
  page: number;
}

export async function fetchCryptoNews(page: number = 1): Promise<NewsItem[]> {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/news?page=${page}`
  );

  if (!res.ok) {
    throw new Error(`CoinGecko news error: ${res.status}`);
  }

  const json: CoinGeckoNewsResponse = await res.json();

  return json.data
    .filter((item) => item.locale === 'en')
    .map((item) => ({
      id: `cg-${item.id}`,
      title: item.title,
      summary: item.description,
      source: item.news_site,
      author: item.author,
      url: item.url,
      imageUrl: item.thumb_2x,
      publishedAt: new Date(item.created_at * 1000).toISOString(),
    }));
}
