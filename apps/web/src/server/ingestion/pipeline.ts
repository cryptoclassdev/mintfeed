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
  feedMap: Map<string, (typeof RSS_FEEDS)[number]>
): Promise<typeof articles.$inferInsert | null> {
  const feed = feedMap.get(article.source)!;

  const imageUrl = await resolveImage(article.imageUrl, article.originalUrl, feed);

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
