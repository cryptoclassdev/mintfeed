import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { db } from '../db';
import { articles } from '../db/schema';
import { desc, lt, eq, and } from 'drizzle-orm';
import { FEED_PAGE_SIZE } from '@mintfeed/shared';
import type { NewsFeedResponse } from '@mintfeed/shared';

export const newsRouter = router({
  feed: publicProcedure
    .input(
      z.object({
        cursor: z.string().optional(),
        limit: z.number().min(1).max(50).default(FEED_PAGE_SIZE),
      }).optional()
    )
    .query(async ({ input }): Promise<NewsFeedResponse> => {
      const limit = input?.limit ?? FEED_PAGE_SIZE;

      const conditions = [eq(articles.isActive, true)];

      if (input?.cursor) {
        conditions.push(lt(articles.publishedAt, new Date(input.cursor)));
      }

      const rows = await db
        .select()
        .from(articles)
        .where(and(...conditions))
        .orderBy(desc(articles.publishedAt))
        .limit(limit + 1);

      const hasMore = rows.length > limit;
      const items = rows.slice(0, limit).map((row) => ({
        id: row.id,
        title: row.headline,
        summary: row.summary,
        source: row.source,
        author: '',
        url: row.originalUrl,
        imageUrl: row.imageUrl ?? '',
        publishedAt: row.publishedAt.toISOString(),
        tags: row.tags,
      }));

      return {
        items,
        nextCursor: hasMore ? items[items.length - 1]?.publishedAt : undefined,
        hasMore,
      };
    }),

  refresh: publicProcedure.mutation(async () => {
    const count = await db
      .select()
      .from(articles)
      .where(eq(articles.isActive, true))
      .then((r) => r.length);
    return { items: count };
  }),
});
