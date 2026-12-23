import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import {
  ARTICLE_PUBLISHED_AT_INDEX,
  ARTICLE_SLUG_INDEX,
} from './blog.constants'

export const articles = pgTable(
  'articles',
  {
    id: uuid().primaryKey().defaultRandom(),
    title: text().notNull(),
    slug: text().notNull(),
    summary: text().notNull(),
    text: text().notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex(ARTICLE_SLUG_INDEX).on(table.slug),
    index(ARTICLE_PUBLISHED_AT_INDEX).on(table.publishedAt, table.id),
  ],
)

export const ARTICLE_PREVIEW_COLUMNS = {
  id: articles.id,
  title: articles.title,
  slug: articles.slug,
  summary: articles.summary,
  publishedAt: articles.publishedAt,
}
