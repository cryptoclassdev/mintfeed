# RSS Ingestion Pipeline Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an RSS ingestion pipeline that fetches crypto news from 8 sources every 15 minutes, deduplicates, summarizes with Gemini AI, and stores in Vercel Postgres for the mobile app to consume.

**Architecture:** New `apps/web` Next.js 14+ App Router project in the monorepo. tRPC serves the mobile app. Vercel Cron triggers `POST /api/ingest` every 15 minutes. Drizzle ORM manages Vercel Postgres. Gemini 2.0 Flash generates headlines, summaries, and tags.

**Tech Stack:** Next.js 14+, tRPC 10, Drizzle ORM, Vercel Postgres, Google Generative AI (Gemini 2.0 Flash), rss-parser, node-html-parser

---

## Task 1: Scaffold Next.js App in Monorepo

**Files:**
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/next.config.js`
- Create: `apps/web/src/app/layout.tsx`
- Create: `apps/web/src/app/page.tsx`
- Create: `apps/web/vercel.json`
- Create: `apps/web/.env.example`

**Step 1: Create the Next.js app**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed
mkdir -p apps/web/src/app
```

**Step 2: Create `apps/web/package.json`**

```json
{
  "name": "@mintfeed/web",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "next dev --port 3001",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio"
  },
  "dependencies": {
    "@google/generative-ai": "^0.24.1",
    "@mintfeed/shared": "workspace:*",
    "@trpc/server": "^10.45.0",
    "@vercel/postgres": "^0.10.0",
    "drizzle-orm": "^0.38.0",
    "next": "^14.2.0",
    "node-html-parser": "^6.1.0",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "rss-parser": "^3.13.0",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@types/node": "^22.0.0",
    "@types/react": "~19.1.17",
    "drizzle-kit": "^0.30.0",
    "typescript": "^5.7.0",
    "vitest": "^2.0.0"
  }
}
```

**Step 3: Create `apps/web/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

**Step 4: Create `apps/web/next.config.js`**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@mintfeed/shared'],
};

module.exports = nextConfig;
```

**Step 5: Create `apps/web/src/app/layout.tsx`**

```tsx
export const metadata = {
  title: 'MintFeed API',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

**Step 6: Create `apps/web/src/app/page.tsx`**

```tsx
export default function Home() {
  return (
    <main>
      <h1>MintFeed API</h1>
      <p>Status: Running</p>
    </main>
  );
}
```

**Step 7: Create `apps/web/vercel.json`**

```json
{
  "crons": [
    {
      "path": "/api/ingest",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

**Step 8: Create `apps/web/.env.example`**

```bash
# Vercel Postgres (auto-set by Vercel when linked)
POSTGRES_URL=postgresql://user:password@host:5432/cryptofeed

# Google AI
GEMINI_API_KEY=your_gemini_api_key_here

# Vercel Cron (auto-set by Vercel)
CRON_SECRET=your_cron_secret_here
```

**Step 9: Install dependencies**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed
pnpm install
```

**Step 10: Verify Next.js starts**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm dev
```

Expected: Next.js dev server starts on port 3001.

**Step 11: Commit**

```bash
git add apps/web/
git commit -m "feat: scaffold Next.js app in monorepo (apps/web)"
```

---

## Task 2: Set Up Drizzle ORM + Database Schema

**Files:**
- Create: `apps/web/drizzle.config.ts`
- Create: `apps/web/src/server/db/schema.ts`
- Create: `apps/web/src/server/db/index.ts`

**Step 1: Create `apps/web/drizzle.config.ts`**

```ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.POSTGRES_URL!,
  },
});
```

**Step 2: Create `apps/web/src/server/db/schema.ts`**

```ts
import { pgTable, uuid, text, timestamp, boolean, index } from 'drizzle-orm/pg-core';

export const articles = pgTable('articles', {
  id: uuid('id').primaryKey().defaultRandom(),
  originalUrl: text('original_url').unique().notNull(),
  originalTitle: text('original_title').notNull(),
  headline: text('headline').notNull(),
  summary: text('summary').notNull(),
  imageUrl: text('image_url'),
  source: text('source').notNull(),
  tags: text('tags').array().notNull().default([]),
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull(),
  ingestedAt: timestamp('ingested_at', { withTimezone: true }).notNull().defaultNow(),
  isActive: boolean('is_active').notNull().default(true),
}, (table) => [
  index('idx_articles_published_at').on(table.publishedAt),
  index('idx_articles_source').on(table.source),
]);
```

Note: Drizzle does not support GIN indexes declaratively. The GIN index on `tags` will be added via a raw SQL migration if needed later. The `published_at` and `source` B-tree indexes cover the primary query patterns.

**Step 3: Create `apps/web/src/server/db/index.ts`**

```ts
import { sql } from '@vercel/postgres';
import { drizzle } from 'drizzle-orm/vercel-postgres';
import * as schema from './schema';

export const db = drizzle(sql, { schema });
export type DB = typeof db;
```

**Step 4: Generate initial migration**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm db:generate
```

Expected: Creates `drizzle/` folder with SQL migration file.

**Step 5: Commit**

```bash
git add apps/web/drizzle.config.ts apps/web/src/server/db/ apps/web/drizzle/
git commit -m "feat: add Drizzle schema for articles table"
```

---

## Task 3: Set Up tRPC in Next.js

**Files:**
- Create: `apps/web/src/server/trpc.ts`
- Create: `apps/web/src/server/routers/news.ts`
- Create: `apps/web/src/server/routers/_app.ts`
- Create: `apps/web/src/app/api/trpc/[trpc]/route.ts`

**Step 1: Create `apps/web/src/server/trpc.ts`**

```ts
import { initTRPC } from '@trpc/server';

const t = initTRPC.create();

export const router = t.router;
export const publicProcedure = t.procedure;
```

**Step 2: Create `apps/web/src/server/routers/news.ts`**

This replaces the CoinGecko-based news router with a Postgres-backed one. The response shape matches the existing `NewsFeedResponse` type so the mobile app works unchanged.

```ts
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
        // cursor is the publishedAt ISO string of the last item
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
    const count = await db.select().from(articles).where(eq(articles.isActive, true)).then(r => r.length);
    return { items: count };
  }),
});
```

**Step 3: Create `apps/web/src/server/routers/_app.ts`**

```ts
import { router } from '../trpc';
import { newsRouter } from './news';

export const appRouter = router({
  news: newsRouter,
});

export type AppRouter = typeof appRouter;
```

**Step 4: Create `apps/web/src/app/api/trpc/[trpc]/route.ts`**

```ts
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '@/server/routers/_app';

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: '/api/trpc',
    req,
    router: appRouter,
    createContext: () => ({}),
  });

export { handler as GET, handler as POST };
```

**Step 5: Commit**

```bash
git add apps/web/src/server/trpc.ts apps/web/src/server/routers/ apps/web/src/app/api/trpc/
git commit -m "feat: add tRPC router with DB-backed news feed"
```

---

## Task 4: RSS Feed Config + Parser

**Files:**
- Create: `apps/web/src/server/ingestion/feeds.ts`
- Create: `apps/web/src/server/ingestion/parser.ts`
- Create: `apps/web/src/server/ingestion/__tests__/parser.test.ts`

**Step 1: Write the test for RSS parsing**

Create `apps/web/src/server/ingestion/__tests__/parser.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest';
import { parseRssFeed, type RawArticle } from '../parser';

// Mock rss-parser
vi.mock('rss-parser', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      parseURL: vi.fn().mockResolvedValue({
        items: [
          {
            title: 'Bitcoin Hits $100K',
            link: 'https://example.com/btc-100k',
            contentSnippet: 'Bitcoin surged to an all-time high...',
            isoDate: '2026-02-23T10:00:00Z',
            enclosure: { url: 'https://example.com/image.jpg' },
          },
          {
            title: 'Ethereum Upgrade Live',
            link: 'https://example.com/eth-upgrade',
            contentSnippet: 'Ethereum completed its latest upgrade...',
            isoDate: '2026-02-23T09:00:00Z',
          },
        ],
      }),
    })),
  };
});

describe('parseRssFeed', () => {
  it('parses RSS items into RawArticle format', async () => {
    const result = await parseRssFeed({
      name: 'TestPub',
      url: 'https://example.com/feed',
      fallbackImage: 'https://example.com/logo.png',
    });

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      originalTitle: 'Bitcoin Hits $100K',
      originalUrl: 'https://example.com/btc-100k',
      description: 'Bitcoin surged to an all-time high...',
      publishedAt: new Date('2026-02-23T10:00:00Z'),
      imageUrl: 'https://example.com/image.jpg',
      source: 'TestPub',
    });
    // Second item has no enclosure, so imageUrl is null
    expect(result[1].imageUrl).toBeNull();
  });

  it('returns empty array on fetch failure', async () => {
    const RssParser = (await import('rss-parser')).default;
    vi.mocked(RssParser).mockImplementationOnce(() => ({
      parseURL: vi.fn().mockRejectedValue(new Error('Network error')),
    }) as any);

    const result = await parseRssFeed({
      name: 'TestPub',
      url: 'https://broken.com/feed',
      fallbackImage: 'https://example.com/logo.png',
    });

    expect(result).toEqual([]);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/parser.test.ts
```

Expected: FAIL — module `../parser` not found.

**Step 3: Create `apps/web/src/server/ingestion/feeds.ts`**

```ts
export interface FeedConfig {
  name: string;
  url: string;
  fallbackImage: string;
}

export const RSS_FEEDS: FeedConfig[] = [
  {
    name: 'CoinDesk',
    url: 'https://coindesk.com/arc/outboundfeeds/rss/',
    fallbackImage: 'https://www.coindesk.com/resizer/v2/https%3A%2F%2Fcoindesk.com%2Fstatic%2Fimages%2Flogos%2Fcoindesk-logo-192.png',
  },
  {
    name: 'Decrypt',
    url: 'https://decrypt.co/feed',
    fallbackImage: 'https://decrypt.co/wp-content/themes/flavor/assets/images/favicon-192x192.png',
  },
  {
    name: 'CoinTelegraph',
    url: 'https://cointelegraph.com/rss',
    fallbackImage: 'https://cointelegraph.com/assets/img/logo.svg',
  },
  {
    name: 'Blockworks',
    url: 'https://blockworks.co/feed',
    fallbackImage: 'https://blockworks.co/favicon.ico',
  },
  {
    name: 'The Block',
    url: 'https://www.theblock.co/rss.xml',
    fallbackImage: 'https://www.theblock.co/favicon.ico',
  },
  {
    name: 'Bitcoin Magazine',
    url: 'https://bitcoinmagazine.com/feed',
    fallbackImage: 'https://bitcoinmagazine.com/favicon.ico',
  },
  {
    name: 'CryptoSlate',
    url: 'https://cryptoslate.com/feed/',
    fallbackImage: 'https://cryptoslate.com/favicon.ico',
  },
  {
    name: 'Protos',
    url: 'https://protos.com/feed/',
    fallbackImage: 'https://protos.com/favicon.ico',
  },
];
```

**Step 4: Create `apps/web/src/server/ingestion/parser.ts`**

```ts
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
```

**Step 5: Add vitest config**

Create `apps/web/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

**Step 6: Run test to verify it passes**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/parser.test.ts
```

Expected: PASS

**Step 7: Commit**

```bash
git add apps/web/src/server/ingestion/ apps/web/vitest.config.ts
git commit -m "feat: add RSS feed config and parser with tests"
```

---

## Task 5: Deduplication Logic

**Files:**
- Create: `apps/web/src/server/ingestion/dedup.ts`
- Create: `apps/web/src/server/ingestion/__tests__/dedup.test.ts`

**Step 1: Write the test**

Create `apps/web/src/server/ingestion/__tests__/dedup.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { normalizeTitle, isTitleSimilar } from '../dedup';

describe('normalizeTitle', () => {
  it('lowercases and strips punctuation', () => {
    expect(normalizeTitle('Bitcoin Hits $100K!!!')).toBe('bitcoin hits 100k');
  });

  it('collapses whitespace', () => {
    expect(normalizeTitle('  Bitcoin   Hits  ')).toBe('bitcoin hits');
  });
});

describe('isTitleSimilar', () => {
  it('detects identical titles', () => {
    expect(isTitleSimilar('Bitcoin Hits $100K', 'Bitcoin Hits $100K')).toBe(true);
  });

  it('detects near-duplicate titles with minor differences', () => {
    expect(isTitleSimilar('Bitcoin Hits $100K: A Milestone', 'Bitcoin Hits $100K — A Milestone')).toBe(true);
  });

  it('rejects clearly different titles', () => {
    expect(isTitleSimilar('Bitcoin Hits $100K', 'Ethereum Upgrade Goes Live')).toBe(false);
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/dedup.test.ts
```

Expected: FAIL — module not found.

**Step 3: Create `apps/web/src/server/ingestion/dedup.ts`**

```ts
import { db } from '../db';
import { articles } from '../db/schema';
import { inArray, gte, and } from 'drizzle-orm';
import type { RawArticle } from './parser';

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isTitleSimilar(a: string, b: string): boolean {
  const na = normalizeTitle(a);
  const nb = normalizeTitle(b);
  if (na === nb) return true;

  // Check if one title contains 80%+ of the other's words
  const wordsA = new Set(na.split(' '));
  const wordsB = new Set(nb.split(' '));
  const smaller = wordsA.size <= wordsB.size ? wordsA : wordsB;
  const larger = wordsA.size <= wordsB.size ? wordsB : wordsA;

  let overlap = 0;
  for (const word of smaller) {
    if (larger.has(word)) overlap++;
  }

  return overlap / smaller.size >= 0.8;
}

export async function deduplicateArticles(rawArticles: RawArticle[]): Promise<RawArticle[]> {
  if (rawArticles.length === 0) return [];

  const urls = rawArticles.map((a) => a.originalUrl);

  // Check existing URLs in DB
  const existing = await db
    .select({ originalUrl: articles.originalUrl, originalTitle: articles.originalTitle })
    .from(articles)
    .where(
      and(
        inArray(articles.originalUrl, urls),
      )
    );

  const existingUrls = new Set(existing.map((e) => e.originalUrl));

  // Also fetch recent titles for near-duplicate check (last 24h)
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentTitles = await db
    .select({ originalTitle: articles.originalTitle })
    .from(articles)
    .where(gte(articles.ingestedAt, oneDayAgo));

  const recentTitleList = recentTitles.map((r) => r.originalTitle);

  return rawArticles.filter((article) => {
    // Skip if URL already exists
    if (existingUrls.has(article.originalUrl)) return false;

    // Skip if a near-duplicate title exists from the last 24h
    for (const existingTitle of recentTitleList) {
      if (isTitleSimilar(article.originalTitle, existingTitle)) return false;
    }

    return true;
  });
}
```

**Step 4: Run test to verify it passes**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/dedup.test.ts
```

Expected: PASS (unit tests only test pure functions, not DB queries).

**Step 5: Commit**

```bash
git add apps/web/src/server/ingestion/dedup.ts apps/web/src/server/ingestion/__tests__/dedup.test.ts
git commit -m "feat: add deduplication logic with title similarity"
```

---

## Task 6: Image Extraction

**Files:**
- Create: `apps/web/src/server/ingestion/images.ts`
- Create: `apps/web/src/server/ingestion/__tests__/images.test.ts`

**Step 1: Write the test**

Create `apps/web/src/server/ingestion/__tests__/images.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest';
import { extractOgImage } from '../images';

// Mock fetch
global.fetch = vi.fn();

describe('extractOgImage', () => {
  it('extracts og:image from HTML', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(
        '<html><head><meta property="og:image" content="https://example.com/og.jpg" /></head><body></body></html>'
      ),
    } as any);

    const result = await extractOgImage('https://example.com/article');
    expect(result).toBe('https://example.com/og.jpg');
  });

  it('returns null when no og:image found', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve('<html><head><title>Test</title></head><body></body></html>'),
    } as any);

    const result = await extractOgImage('https://example.com/article');
    expect(result).toBeNull();
  });

  it('returns null on fetch failure', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('timeout'));

    const result = await extractOgImage('https://example.com/article');
    expect(result).toBeNull();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/images.test.ts
```

Expected: FAIL — module not found.

**Step 3: Create `apps/web/src/server/ingestion/images.ts`**

```ts
import { parse } from 'node-html-parser';
import type { FeedConfig } from './feeds';

export async function extractOgImage(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(10_000),
      headers: {
        'User-Agent': 'MintFeed/1.0 (News Aggregator)',
      },
    });

    if (!res.ok) return null;

    const html = await res.text();
    const root = parse(html);
    const ogImage = root.querySelector('meta[property="og:image"]');
    return ogImage?.getAttribute('content') ?? null;
  } catch {
    return null;
  }
}

export async function resolveImage(
  rssImageUrl: string | null,
  articleUrl: string,
  feedConfig: FeedConfig
): Promise<string> {
  // 1. Use RSS enclosure image if available
  if (rssImageUrl) return rssImageUrl;

  // 2. Try OG scrape
  const ogImage = await extractOgImage(articleUrl);
  if (ogImage) return ogImage;

  // 3. Fallback to publication logo
  return feedConfig.fallbackImage;
}
```

**Step 4: Run test to verify it passes**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/images.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/server/ingestion/images.ts apps/web/src/server/ingestion/__tests__/images.test.ts
git commit -m "feat: add image extraction with OG scrape and fallback"
```

---

## Task 7: Gemini AI Summarizer

**Files:**
- Create: `apps/web/src/server/ingestion/summarizer.ts`
- Create: `apps/web/src/server/ingestion/__tests__/summarizer.test.ts`

**Step 1: Write the test**

Create `apps/web/src/server/ingestion/__tests__/summarizer.test.ts`:

```ts
import { describe, it, expect, vi } from 'vitest';
import { buildPrompt, parseSummaryResponse } from '../summarizer';

describe('buildPrompt', () => {
  it('includes title and description', () => {
    const prompt = buildPrompt('Bitcoin Hits $100K', 'Bitcoin surged to new highs...');
    expect(prompt).toContain('Bitcoin Hits $100K');
    expect(prompt).toContain('Bitcoin surged to new highs...');
  });
});

describe('parseSummaryResponse', () => {
  it('parses valid JSON response', () => {
    const input = '{"headline": "BTC Breaks Records", "summary": "Bitcoin hit 100k today.", "tags": ["Bitcoin"]}';
    const result = parseSummaryResponse(input);
    expect(result).toEqual({
      headline: 'BTC Breaks Records',
      summary: 'Bitcoin hit 100k today.',
      tags: ['Bitcoin'],
    });
  });

  it('handles JSON wrapped in markdown code blocks', () => {
    const input = '```json\n{"headline": "Test", "summary": "Test summary.", "tags": ["DeFi"]}\n```';
    const result = parseSummaryResponse(input);
    expect(result).toEqual({
      headline: 'Test',
      summary: 'Test summary.',
      tags: ['DeFi'],
    });
  });

  it('returns null for invalid JSON', () => {
    const result = parseSummaryResponse('not json at all');
    expect(result).toBeNull();
  });

  it('returns null when required fields are missing', () => {
    const result = parseSummaryResponse('{"headline": "Test"}');
    expect(result).toBeNull();
  });
});
```

**Step 2: Run test to verify it fails**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/summarizer.test.ts
```

Expected: FAIL — module not found.

**Step 3: Create `apps/web/src/server/ingestion/summarizer.ts`**

```ts
import { GoogleGenerativeAI } from '@google/generative-ai';

const VALID_TAGS = [
  'Bitcoin', 'Ethereum', 'Solana', 'DeFi', 'NFT', 'Regulation',
  'Macro', 'Exchange', 'Layer2', 'Altcoin', 'Hack', 'Fundraising',
  'Stablecoin', 'Mining', 'ETF',
] as const;

export interface SummaryResult {
  headline: string;
  summary: string;
  tags: string[];
}

export function buildPrompt(title: string, description: string): string {
  return `You are a content editor for a crypto news app targeting high-conviction crypto investors. Your writing is punchy, direct, and treats the reader as smart.

Given the article below, produce three things:

1. HEADLINE: A clickbait-style headline, max 12 words. It should create urgency or curiosity. Do not use quotation marks.

2. SUMMARY: A 60-word (strict maximum) summary that tells the reader everything they need to know. No fluff. Write in present tense. Lead with the most important fact.

3. TAGS: A JSON array of 1-4 tags from this list only:
${JSON.stringify(VALID_TAGS)}

Respond ONLY with valid JSON in this exact format:
{"headline": "...", "summary": "...", "tags": ["...", "..."]}

Article title: ${title}
Article excerpt: ${description}`;
}

export function parseSummaryResponse(text: string): SummaryResult | null {
  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    if (!parsed.headline || !parsed.summary || !Array.isArray(parsed.tags)) {
      return null;
    }

    // Filter to only valid tags
    const validTags = parsed.tags.filter((t: string) =>
      VALID_TAGS.includes(t as any)
    );

    return {
      headline: parsed.headline,
      summary: parsed.summary,
      tags: validTags.length > 0 ? validTags : ['Altcoin'],
    };
  } catch {
    return null;
  }
}

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');
  }
  return genAI;
}

export async function summarizeArticle(
  title: string,
  description: string,
): Promise<SummaryResult | null> {
  const model = getGenAI().getGenerativeModel({ model: 'gemini-2.0-flash' });
  const prompt = buildPrompt(title, description);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = parseSummaryResponse(text);
      if (parsed) return parsed;
    } catch (error) {
      console.error(`[Gemini] Attempt ${attempt + 1} failed: ${error}`);
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }

  return null;
}
```

**Step 4: Run test to verify it passes**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm vitest run src/server/ingestion/__tests__/summarizer.test.ts
```

Expected: PASS

**Step 5: Commit**

```bash
git add apps/web/src/server/ingestion/summarizer.ts apps/web/src/server/ingestion/__tests__/summarizer.test.ts
git commit -m "feat: add Gemini AI summarizer with prompt and parsing"
```

---

## Task 8: Pipeline Orchestrator

**Files:**
- Create: `apps/web/src/server/ingestion/pipeline.ts`

**Step 1: Create `apps/web/src/server/ingestion/pipeline.ts`**

```ts
import { db } from '../db';
import { articles } from '../db/schema';
import { RSS_FEEDS } from './feeds';
import { fetchAllFeeds } from './parser';
import { deduplicateArticles } from './dedup';
import { resolveImage } from './images';
import { summarizeArticle } from './summarizer';
import type { RawArticle } from './parser';

interface RunLog {
  runId: string;
  startedAt: string;
  completedAt: string;
  feedsPolled: number;
  articlesSeenTotal: number;
  articlesNew: number;
  articlesProcessed: number;
  articlesFailed: number;
  geminiCallsMade: number;
}

async function processArticle(
  article: RawArticle,
  feedMap: Map<string, typeof RSS_FEEDS[number]>
): Promise<typeof articles.$inferInsert | null> {
  const feed = feedMap.get(article.source)!;

  // Resolve image
  const imageUrl = await resolveImage(article.imageUrl, article.originalUrl, feed);

  // Summarize with Gemini
  const summary = await summarizeArticle(article.originalTitle, article.description);
  if (!summary) return null;

  return {
    originalUrl: article.originalUrl,
    originalTitle: article.originalTitle,
    headline: summary.headline,
    summary: summary.summary,
    imageUrl,
    source: article.source,
    tags: summary.tags,
    publishedAt: article.publishedAt,
  };
}

export async function runIngestionPipeline(): Promise<RunLog> {
  const runId = crypto.randomUUID();
  const startedAt = new Date().toISOString();

  console.log(`[Pipeline] Starting run ${runId}`);

  // 1. Fetch all feeds
  const allArticles = await fetchAllFeeds(RSS_FEEDS);
  console.log(`[Pipeline] Fetched ${allArticles.length} total articles from ${RSS_FEEDS.length} feeds`);

  // 2. Deduplicate
  const newArticles = await deduplicateArticles(allArticles);
  console.log(`[Pipeline] ${newArticles.length} new articles after dedup`);

  // Build feed lookup map
  const feedMap = new Map(RSS_FEEDS.map((f) => [f.name, f]));

  // 3. Process in batches of 5
  let articlesProcessed = 0;
  let articlesFailed = 0;
  let geminiCallsMade = 0;
  const BATCH_SIZE = 5;

  for (let i = 0; i < newArticles.length; i += BATCH_SIZE) {
    const batch = newArticles.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map(async (article) => {
        geminiCallsMade++;
        return processArticle(article, feedMap);
      })
    );

    const toInsert: (typeof articles.$inferInsert)[] = [];

    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        toInsert.push(result.value);
        articlesProcessed++;
      } else {
        articlesFailed++;
        if (result.status === 'rejected') {
          console.error(`[Pipeline] Article failed: ${result.reason}`);
        }
      }
    }

    // Batch insert
    if (toInsert.length > 0) {
      try {
        await db.insert(articles).values(toInsert);
      } catch (error) {
        console.error(`[Pipeline] DB insert failed: ${error}`);
        articlesFailed += toInsert.length;
        articlesProcessed -= toInsert.length;
      }
    }
  }

  const completedAt = new Date().toISOString();

  const log: RunLog = {
    runId,
    startedAt,
    completedAt,
    feedsPolled: RSS_FEEDS.length,
    articlesSeenTotal: allArticles.length,
    articlesNew: newArticles.length,
    articlesProcessed,
    articlesFailed,
    geminiCallsMade,
  };

  console.log(`[Pipeline] Run complete:`, JSON.stringify(log));
  return log;
}
```

**Step 2: Commit**

```bash
git add apps/web/src/server/ingestion/pipeline.ts
git commit -m "feat: add ingestion pipeline orchestrator"
```

---

## Task 9: Cron API Route

**Files:**
- Create: `apps/web/src/app/api/ingest/route.ts`

**Step 1: Create `apps/web/src/app/api/ingest/route.ts`**

```ts
import { NextResponse } from 'next/server';
import { runIngestionPipeline } from '@/server/ingestion/pipeline';

export async function POST(request: Request) {
  // Verify cron secret in production
  if (process.env.NODE_ENV === 'production') {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const log = await runIngestionPipeline();
    return NextResponse.json(log);
  } catch (error) {
    console.error('[Ingest] Pipeline crashed:', error);
    return NextResponse.json(
      { error: 'Pipeline failed', message: String(error) },
      { status: 500 }
    );
  }
}

// Vercel Cron needs a longer timeout
export const maxDuration = 300; // 5 minutes
```

**Step 2: Commit**

```bash
git add apps/web/src/app/api/ingest/route.ts
git commit -m "feat: add cron-triggered ingestion API route"
```

---

## Task 10: Update Shared Types

**Files:**
- Modify: `packages/shared/src/types/news.ts`

**Step 1: Update the `NewsItem` type to include tags**

The current `NewsItem` type in `packages/shared/src/types/news.ts`:

```ts
export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  author: string;
  url: string;
  imageUrl: string;
  publishedAt: string;
}
```

Update to:

```ts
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
```

The `tags` field is optional to maintain backward compatibility with the existing mobile app. The mobile app can start using tags when it's ready, without breaking.

**Step 2: Commit**

```bash
git add packages/shared/src/types/news.ts
git commit -m "feat: add optional tags field to NewsItem type"
```

---

## Task 11: Update Mobile tRPC Client URL

**Files:**
- Modify: `apps/mobile/src/lib/trpc.ts`
- Modify: `packages/shared/src/constants/index.ts`

**Step 1: Update constants**

In `packages/shared/src/constants/index.ts`, add a web API URL constant:

```ts
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3001';

export const SOLANA_CLUSTER = 'devnet' as const;
export const SOLANA_RPC_URL = 'https://api.devnet.solana.com';

export const FEED_PAGE_SIZE = 10;
```

Note the port change from `3000` to `3001` to match the new Next.js app.

**Step 2: Update tRPC client**

In `apps/mobile/src/lib/trpc.ts`, update the import to use the new `AppRouter` from `@mintfeed/web`:

The tRPC client type needs to reference the new Next.js app's router. Update the type import:

```ts
import type { AppRouter } from '@mintfeed/web/src/server/routers/_app';
```

And update the fallback port in `getApiUrl()` from `3000` to `3001`.

However, this creates a dependency on `apps/web` from `apps/mobile`. A cleaner approach: export the `AppRouter` type from `@mintfeed/web` in its `package.json` exports field, or keep using the existing Express server during development and only switch when deploying.

**Pragmatic approach for now:** Update the port in the mobile tRPC client to `3001` and update the type import path. The monorepo's TypeScript project references handle the type resolution.

**Step 3: Commit**

```bash
git add packages/shared/src/constants/index.ts apps/mobile/src/lib/trpc.ts
git commit -m "feat: update mobile client to point at Next.js backend"
```

---

## Task 12: Integration Test — Manual Verification

**Step 1: Set up local Postgres**

For local development, use a local Postgres instance or connect to Vercel Postgres. Create a `.env` file in `apps/web/`:

```bash
cp apps/web/.env.example apps/web/.env
# Edit .env with your actual credentials
```

**Step 2: Push the schema to the database**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm db:push
```

Expected: Tables created successfully.

**Step 3: Start the Next.js dev server**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/web
pnpm dev
```

**Step 4: Trigger ingestion manually**

```bash
curl -X POST http://localhost:3001/api/ingest
```

Expected: JSON response with run log showing articles fetched, processed, and written to DB.

**Step 5: Verify feed endpoint**

```bash
curl http://localhost:3001/api/trpc/news.feed
```

Expected: JSON response with articles from the database.

**Step 6: Start the mobile app**

```bash
cd /Users/vaibhavsharma/Seb/mintfeed/apps/mobile
pnpm dev
```

Verify the mobile app loads articles from the new backend.

---

## Task Summary

| Task | Description | Dependencies |
|------|-------------|-------------|
| 1 | Scaffold Next.js app | None |
| 2 | Drizzle schema + DB setup | Task 1 |
| 3 | tRPC in Next.js | Tasks 1, 2 |
| 4 | RSS feed config + parser | Task 1 |
| 5 | Deduplication logic | Tasks 2, 4 |
| 6 | Image extraction | Task 4 |
| 7 | Gemini summarizer | Task 1 |
| 8 | Pipeline orchestrator | Tasks 4, 5, 6, 7 |
| 9 | Cron API route | Tasks 2, 8 |
| 10 | Update shared types | None (can be parallel) |
| 11 | Update mobile client | Tasks 3, 10 |
| 12 | Integration test | All above |

Tasks 4, 5, 6, 7 can be developed in parallel after Task 2 is done. Tasks 10-11 are independent of the ingestion pipeline work.
