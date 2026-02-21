import { z } from 'zod';
import { router, publicProcedure } from '../router';
import { fetchCryptoNews } from '../services/newsSource';
import { summarizeArticle } from '../services/summarizer';
import { TTLCache } from '../cache';
import type { NewsItem, NewsFeedResponse } from '@mintfeed/shared';
import { NEWS_CATEGORIES, FEED_PAGE_SIZE } from '@mintfeed/shared';

const newsCache = new TTLCache<NewsItem[]>(5 * 60 * 1000);

async function getOrFetchNews(): Promise<NewsItem[]> {
  const cached = newsCache.get('feed');
  if (cached) return cached;

  try {
    console.log('Fetching live data from CoinGecko...');
    const rawNews = await fetchCryptoNews();
    console.log(`Got ${rawNews.length} items from CoinGecko`);

    const hasAI = !!process.env.GEMINI_API_KEY;
    if (hasAI) {
      console.log('Summarizing with Gemini...');
    }

    const items: NewsItem[] = await Promise.all(
      rawNews.slice(0, 20).map(async (article, index) => {
        if (hasAI) {
          try {
            const { headline, summary } = await summarizeArticle(article.title, article.source);
            console.log(`  ✓ ${headline}`);
            return {
              id: `news-${Date.now()}-${index}`,
              title: headline,
              summary,
              source: article.source,
              url: article.url,
              category: article.category,
              publishedAt: article.publishedAt,
            };
          } catch (err) {
            console.error(`  ✗ Gemini failed for "${article.title}":`, (err as Error).message);
          }
        }
        return {
          id: `news-${Date.now()}-${index}`,
          title: article.title,
          summary: 'Tap to read more on CoinGecko.',
          source: article.source,
          url: article.url,
          category: article.category,
          publishedAt: article.publishedAt,
        };
      })
    );

    newsCache.set('feed', items);
    return items;
  } catch (error) {
    console.error('Failed to fetch news:', error);
    return getMockNews();
  }
}

function getMockNews(): NewsItem[] {
  return [
    {
      id: 'mock-1',
      title: 'Bitcoin Smashes Through $100K — Is This Just The Beginning?',
      summary: 'Bitcoin has officially crossed the $100,000 mark for the first time in history, sending shockwaves through global financial markets. Institutional investors are piling in as ETF inflows reach record levels. Analysts predict this could be the start of a massive bull run.',
      source: 'CoinGecko',
      url: 'https://www.coingecko.com/en/coins/bitcoin',
      category: 'BTC',
      publishedAt: new Date().toISOString(),
    },
    {
      id: 'mock-2',
      title: 'Ethereum Layer 2 Wars Heat Up — Who Will Win?',
      summary: 'The battle for Ethereum Layer 2 dominance intensifies as major networks slash fees and boost throughput. Total value locked across L2s has surpassed $50 billion, with several protocols competing for developer mindshare.',
      source: 'CoinGecko',
      url: 'https://www.coingecko.com/en/coins/ethereum',
      category: 'ETH',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ];
}

export const newsRouter = router({
  feed: publicProcedure
    .input(
      z.object({
        cursor: z.string().optional(),
        limit: z.number().min(1).max(50).default(FEED_PAGE_SIZE),
      }).optional()
    )
    .query(async ({ input }) => {
      const limit = input?.limit ?? FEED_PAGE_SIZE;
      const items = await getOrFetchNews();
      const cursorIndex = input?.cursor
        ? items.findIndex((item) => item.id === input.cursor) + 1
        : 0;
      const slice = items.slice(cursorIndex, cursorIndex + limit);
      const nextItem = items[cursorIndex + limit];

      return {
        items: slice,
        nextCursor: nextItem?.id,
        hasMore: !!nextItem,
      } satisfies NewsFeedResponse;
    }),

  byCategory: publicProcedure
    .input(
      z.object({
        category: z.enum(NEWS_CATEGORIES as unknown as [string, ...string[]]),
        cursor: z.string().optional(),
        limit: z.number().min(1).max(50).default(FEED_PAGE_SIZE),
      })
    )
    .query(async ({ input }) => {
      const allItems = await getOrFetchNews();
      const filtered = allItems.filter((item) => item.category === input.category);
      const cursorIndex = input.cursor
        ? filtered.findIndex((item) => item.id === input.cursor) + 1
        : 0;
      const slice = filtered.slice(cursorIndex, cursorIndex + input.limit);
      const nextItem = filtered[cursorIndex + input.limit];

      return {
        items: slice,
        nextCursor: nextItem?.id,
        hasMore: !!nextItem,
      } satisfies NewsFeedResponse;
    }),

  refresh: publicProcedure.mutation(async () => {
    newsCache.clear();
    const items = await getOrFetchNews();
    return { items: items.length };
  }),
});
