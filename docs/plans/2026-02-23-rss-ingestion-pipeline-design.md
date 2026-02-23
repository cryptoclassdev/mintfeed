# RSS Ingestion Pipeline Design

**Date:** 2026-02-23
**Status:** Approved

## Decisions

- **Backend:** New `apps/web` Next.js 14+ App Router project in monorepo
- **Database:** Vercel Postgres with Drizzle ORM
- **AI:** Google Gemini 2.0 Flash (existing `@google/generative-ai` dependency)
- **Scheduling:** Vercel Cron Jobs (every 15 min)
- **API layer:** tRPC (migrated from Express to Next.js adapter)
- **RSS sources:** 8 free feeds (CryptoPanic skipped for v1)

## Architecture

```
Vercel Cron (*/15 * * * *)
    │
    ▼
POST /api/ingest
    │
    ├── Fetch 8 RSS feeds (parallel, 10s timeout each)
    ├── Parse with rss-parser
    ├── Deduplicate against articles table
    ├── Extract images (RSS enclosure → OG scrape → fallback)
    ├── Summarize with Gemini (batches of 5)
    └── Write to Vercel Postgres
         │
         ▼
    articles table
         │
         ▼
    tRPC news.feed query ← Mobile app
```

## File Structure

```
apps/web/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── trpc/[trpc]/route.ts   ← tRPC HTTP handler
│   │   │   └── ingest/route.ts        ← Cron endpoint
│   │   └── page.tsx
│   ├── server/
│   │   ├── db/
│   │   │   ├── schema.ts             ← Drizzle articles schema
│   │   │   └── index.ts              ← Drizzle client
│   │   ├── routers/
│   │   │   └── news.ts               ← tRPC news router (DB-backed)
│   │   ├── trpc.ts
│   │   └── ingestion/
│   │       ├── feeds.ts              ← 8 RSS feed configs
│   │       ├── parser.ts             ← RSS fetch + parse
│   │       ├── dedup.ts              ← URL + title dedup
│   │       ├── images.ts             ← Image extraction chain
│   │       ├── summarizer.ts         ← Gemini integration
│   │       └── pipeline.ts           ← Orchestrator
│   └── lib/
│       └── gemini.ts                 ← Gemini client init
├── drizzle.config.ts
├── vercel.json
└── package.json
```

## Database Schema

```sql
CREATE TABLE articles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_url    TEXT UNIQUE NOT NULL,
  original_title  TEXT NOT NULL,
  headline        TEXT NOT NULL,
  summary         TEXT NOT NULL,
  image_url       TEXT,
  source          TEXT NOT NULL,
  tags            TEXT[] NOT NULL DEFAULT '{}',
  published_at    TIMESTAMPTZ NOT NULL,
  ingested_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_articles_published_at ON articles (published_at DESC);
CREATE INDEX idx_articles_tags ON articles USING GIN (tags);
CREATE INDEX idx_articles_source ON articles (source);
```

## Ingestion Pipeline Steps

1. **Fetch:** 8 RSS feeds fetched in parallel, 10s timeout, failed feeds logged and skipped
2. **Parse:** rss-parser extracts title, link, description, pubDate, enclosure, source
3. **Dedup:** Batch check `original_url` against DB. Also check normalized title similarity within 24h window
4. **Images:** RSS enclosure → OG scrape (HTML head only) → publication fallback logo
5. **Summarize:** Gemini 2.0 Flash, batches of 5 parallel calls. JSON output: headline, summary, tags. Retry once on failure
6. **Write:** Batch insert to articles table. Log structured run summary

## Gemini Prompt

Same as PRD but using Gemini instead of Claude:
- Clickbait headline (max 12 words)
- 60-word summary (strict max)
- 1-4 tags from fixed list
- Response as valid JSON

## tRPC Changes

`news.feed` query changes from CoinGecko API fetch to Postgres query:
- Cursor-based pagination on `published_at`
- Same `NewsItem` response shape (updated with headline/tags fields)

## Mobile App Changes

- Update tRPC client URL to Vercel deployment
- Update `NewsItem` shared type (add tags, rename title→headline)
- Feed/Explore tabs unchanged in behavior

## Cron Config

```json
{
  "crons": [{
    "path": "/api/ingest",
    "schedule": "*/15 * * * *"
  }]
}
```

Protected by `CRON_SECRET` header verification.

## Error Handling

- Each article processed in isolated try-catch
- Failed feeds skipped, pipeline continues
- Gemini: retry once after 2s, then skip
- DB write failures: log, skip (dedup catches next run)
- Structured JSON log per run

## Environment Variables

```
POSTGRES_URL          # Auto-set by Vercel
GEMINI_API_KEY        # Google AI key
CRON_SECRET           # Auto-set by Vercel
```
