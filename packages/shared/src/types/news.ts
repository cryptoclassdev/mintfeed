export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  category: NewsCategory;
  imageUrl?: string;
  publishedAt: string;
}

export type NewsCategory = 'BTC' | 'ETH' | 'DeFi' | 'NFT' | 'Regulation' | 'AI';

export interface NewsFeedResponse {
  items: NewsItem[];
  nextCursor?: string;
  hasMore: boolean;
}
