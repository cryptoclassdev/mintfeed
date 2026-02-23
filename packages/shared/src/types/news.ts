export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  author: string;
  url: string;
  imageUrl: string;
  publishedAt: string;
  tags?: string[];
}

export interface NewsFeedResponse {
  items: NewsItem[];
  nextCursor?: string;
  hasMore: boolean;
}
