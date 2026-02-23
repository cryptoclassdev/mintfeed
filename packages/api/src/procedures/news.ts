import { z } from 'zod';
import { router, publicProcedure } from '../router';
import { fetchCryptoNews } from '../services/newsSource';
import { TTLCache } from '../cache';
import type { NewsItem, NewsFeedResponse } from '@mintfeed/shared';
import { FEED_PAGE_SIZE } from '@mintfeed/shared';

const newsCache = new TTLCache<NewsItem[]>(5 * 60 * 1000);

async function getOrFetchNews(page: number = 1): Promise<NewsItem[]> {
  const cacheKey = `feed-page-${page}`;
  const cached = newsCache.get(cacheKey);
  if (cached) return cached;

  console.log(`Fetching news from CoinGecko (page ${page})...`);
  const items = await fetchCryptoNews(page);
  console.log(`Got ${items.length} news items`);

  newsCache.set(cacheKey, items);
  return items;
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

  refresh: publicProcedure.mutation(async () => {
    newsCache.clear();
    const items = await getOrFetchNews();
    return { items: items.length };
  }),
});
