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
  if (rssImageUrl) return rssImageUrl;

  const ogImage = await extractOgImage(articleUrl);
  if (ogImage) return ogImage;

  return feedConfig.fallbackImage;
}
