import { db } from '../db';
import { articles } from '../db/schema';
import { inArray, gte } from 'drizzle-orm';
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

  const existing = await db
    .select({ originalUrl: articles.originalUrl, originalTitle: articles.originalTitle })
    .from(articles)
    .where(inArray(articles.originalUrl, urls));

  const existingUrls = new Set(existing.map((e) => e.originalUrl));

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentTitles = await db
    .select({ originalTitle: articles.originalTitle })
    .from(articles)
    .where(gte(articles.ingestedAt, oneDayAgo));

  const recentTitleList = recentTitles.map((r) => r.originalTitle);

  return rawArticles.filter((article) => {
    if (existingUrls.has(article.originalUrl)) return false;

    for (const existingTitle of recentTitleList) {
      if (isTitleSimilar(article.originalTitle, existingTitle)) return false;
    }

    return true;
  });
}
