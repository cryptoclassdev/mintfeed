# News Card UI Revamp Design

## Problem
Current UI shows only text-based cards with token market data (not real news). No images. Users see clickbait-style titles generated from price movements, not actual crypto journalism.

## Solution
Switch to CoinGecko's `/api/v3/news` endpoint for real articles with thumbnails. Redesign NewsCard to show image + title + summary in a full-viewport TikTok-style layout.

## Data Source Change

**Before**: CoinGecko `/search/trending` + `/coins/markets` → fake news from price data → Gemini summarization
**After**: CoinGecko `/api/v3/news?page=N` → real articles with titles, descriptions, and thumbnail images

Response fields used:
- `title` — headline
- `description` — article summary
- `thumb_2x` — thumbnail image URL
- `news_site` — source name (Decrypt, Bitcoin Magazine, etc.)
- `author` — article author
- `url` — link to full article
- `created_at` — unix timestamp

## NewsCard Layout

```
┌────────────────────────────┐
│                            │
│   ┌────────────────────┐   │
│   │                    │   │
│   │   Thumbnail image  │   │
│   │   (~45% viewport)  │   │
│   │   rounded corners  │   │
│   │                    │   │
│   └────────────────────┘   │
│   ▒▒ gradient fade ▒▒▒▒▒   │
│                            │
│   Decrypt · 2h ago         │
│                            │
│   BITCOIN CRASHES TO       │
│   $67K AS STRATEGY         │
│   KEEPS BUYING             │
│                            │
│   Summary text here that   │
│   gives context about the  │
│   article in 2-3 lines...  │
│                            │
│        [Read More]         │
│                            │
│  ◉ Feed  ◎ Explore  ◈ Wal │
└────────────────────────────┘
```

## Components Changed

1. **NewsCard** — add Image, gradient overlay, new layout
2. **newsSource.ts** — replace with CoinGecko news API fetch
3. **news.ts procedures** — simplify (no more Gemini, no category inference)
4. **NewsItem type** — update to match CoinGecko news fields (imageUrl becomes required)
5. **Explore screen** — simplify since news endpoint doesn't have coin-specific categories
6. **Remove**: `summarizer.ts` usage from news pipeline (can keep file for future use)

## What Stays the Same
- Full-viewport snap scrolling with FlashList
- Infinite pagination with cursor
- Pull-to-refresh
- Action bar (Share, Save, Source)
- Tab navigation (Feed, Explore, Wallet)
- Dark theme
- TRPC + React Query data layer
