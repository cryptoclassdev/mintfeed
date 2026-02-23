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
