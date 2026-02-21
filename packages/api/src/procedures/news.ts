import { z } from 'zod';
import { router, publicProcedure } from '../router';
import { fetchCryptoNews } from '../services/newsSource';
import { summarizeArticle } from '../services/summarizer';
import { TTLCache } from '../cache';
import type { NewsItem, NewsFeedResponse, NewsCategory } from '@mintfeed/shared';
import { NEWS_CATEGORIES, FEED_PAGE_SIZE } from '@mintfeed/shared';

const newsCache = new TTLCache<NewsItem[]>(5 * 60 * 1000);

async function getOrFetchNews(): Promise<NewsItem[]> {
  const cached = newsCache.get('feed');
  if (cached) return cached;

  const apiKey = process.env.CRYPTOPANIC_API_KEY;
  if (!apiKey) {
    console.warn('CRYPTOPANIC_API_KEY not set, using mock data');
    return getMockNews();
  }

  try {
    const rawNews = await fetchCryptoNews(apiKey);
    const items: NewsItem[] = await Promise.all(
      rawNews.slice(0, 20).map(async (article, index) => {
        try {
          const { headline, summary } = await summarizeArticle(article.title, article.source);
          return {
            id: `news-${Date.now()}-${index}`,
            title: headline,
            summary,
            source: article.source,
            url: article.url,
            category: article.category,
            publishedAt: article.publishedAt,
          };
        } catch {
          return {
            id: `news-${Date.now()}-${index}`,
            title: article.title,
            summary: 'Tap to read the full article.',
            source: article.source,
            url: article.url,
            category: article.category,
            publishedAt: article.publishedAt,
          };
        }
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
      summary: 'Bitcoin has officially crossed the $100,000 mark for the first time in history, sending shockwaves through global financial markets. Institutional investors are piling in as ETF inflows reach record levels. Analysts predict this could be the start of a massive bull run that takes BTC to unprecedented heights by year end.',
      source: 'CoinDesk',
      url: 'https://coindesk.com',
      category: 'BTC',
      publishedAt: new Date().toISOString(),
    },
    {
      id: 'mock-2',
      title: 'Ethereum Layer 2 Wars Heat Up — Who Will Win?',
      summary: 'The battle for Ethereum Layer 2 dominance intensifies as major networks slash fees and boost throughput. Total value locked across L2s has surpassed $50 billion, with several protocols competing for developer mindshare. This fierce competition is driving innovation and making Ethereum more accessible to everyday users worldwide.',
      source: 'The Block',
      url: 'https://theblock.co',
      category: 'ETH',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'mock-3',
      title: 'DeFi Yields Are Back — Here\'s Where Smart Money Is Going',
      summary: 'Decentralized finance protocols are seeing a massive resurgence in yield opportunities as new innovative strategies emerge. Leading platforms offer sustainable double-digit returns through real yield mechanisms rather than inflationary token emissions. Experienced DeFi users are rotating capital into these opportunities before the mainstream catches on to this trend.',
      source: 'DeFi Pulse',
      url: 'https://defipulse.com',
      category: 'DeFi',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'mock-4',
      title: 'SEC Drops Bombshell Crypto Regulation — Industry Reacts',
      summary: 'The Securities and Exchange Commission has announced sweeping new regulatory framework for digital assets that could reshape the entire crypto industry. The proposal creates clear categories for token classification and establishes registration pathways for exchanges. Industry leaders are divided on whether these rules will help or hinder innovation.',
      source: 'Bloomberg',
      url: 'https://bloomberg.com',
      category: 'Regulation',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
    },
    {
      id: 'mock-5',
      title: 'AI Agents Are Trading Crypto — And Beating Humans',
      summary: 'A new wave of AI-powered trading agents is outperforming human traders across major crypto markets. These autonomous systems use advanced language models to analyze sentiment, news, and on-chain data in real time. Early adopters report consistent returns while traditional traders struggle to keep pace with the algorithmic competition.',
      source: 'Decrypt',
      url: 'https://decrypt.co',
      category: 'AI',
      publishedAt: new Date(Date.now() - 14400000).toISOString(),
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
