import RssParser from 'rss-parser';
import type { FeedConfig } from './feeds';

export interface RawArticle {
  originalTitle: string;
  originalUrl: string;
  description: string;
  publishedAt: Date;
  imageUrl: string | null;
  source: string;
}

const parser = new RssParser({
  timeout: 10_000,
});

export async function parseRssFeed(feed: FeedConfig): Promise<RawArticle[]> {
  try {
    const result = await parser.parseURL(feed.url);
    return result.items
      .filter((item) => item.title && item.link)
      .map((item) => ({
        originalTitle: item.title!,
        originalUrl: item.link!,
        description: item.contentSnippet ?? item.content ?? '',
        publishedAt: item.isoDate ? new Date(item.isoDate) : new Date(),
        imageUrl: item.enclosure?.url ?? null,
        source: feed.name,
      }));
  } catch (error) {
    console.error(`[RSS] Failed to fetch ${feed.name}: ${error}`);
    return [];
  }
}

export async function fetchAllFeeds(feeds: FeedConfig[]): Promise<RawArticle[]> {
  const results = await Promise.allSettled(
    feeds.map((feed) => parseRssFeed(feed))
  );

  return results.flatMap((result) =>
    result.status === 'fulfilled' ? result.value : []
  );
}
