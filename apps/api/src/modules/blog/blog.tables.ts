import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import type { StoredPhotoSize } from '@/modules/platform/photos'
import { PHOTO_STATE } from '@/modules/platform/photos/photos.enums'
import { photoState } from '@/modules/platform/photos/photos.tables'
import { files } from '@/modules/platform/uploads/uploads.tables'
import { ARTICLE_TOPIC } from './blog.enums'
import {
  ARTICLE_PUBLISHED_AT_INDEX,
  ARTICLE_SLUG_INDEX,
  ARTICLE_TOPIC_INDEX,
} from './blog.constants'

export const articleTopic = pgEnum('article_topic', ARTICLE_TOPIC)

export const articles = pgTable(
  'articles',
  {
    id: uuid().primaryKey().defaultRandom(),
    title: text().notNull(),
    slug: text().notNull(),
    summary: text().notNull(),
    text: text().notNull(),
    topic: articleTopic().notNull().default(ARTICLE_TOPIC.ARTICLES),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    version: integer().notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex(ARTICLE_SLUG_INDEX).on(table.slug),
    index(ARTICLE_PUBLISHED_AT_INDEX).on(table.publishedAt, table.id),
    index(ARTICLE_TOPIC_INDEX).on(table.topic),
  ],
)

export const articlePhotos = pgTable(
  'article_photos',
  {
    id: uuid().primaryKey().defaultRandom(),
    articleId: uuid('article_id')
      .notNull()
      .references(() => articles.id, { onDelete: 'cascade' }),
    fileId: uuid('file_id')
      .notNull()
      .references(() => files.id),
    isCover: boolean('is_cover').notNull(),
    alt: text().notNull(),
    position: integer().notNull(),
    state: photoState().notNull().default(PHOTO_STATE.PENDING),
    sizes: jsonb().$type<StoredPhotoSize[]>().notNull().default([]),
  },
  (table) => [
    uniqueIndex('article_photos_file_id_unique').on(table.fileId),
    index('article_photos_article_id_index').on(table.articleId),
  ],
)

export const ARTICLE_PREVIEW_COLUMNS = {
  id: articles.id,
  title: articles.title,
  slug: articles.slug,
  summary: articles.summary,
  topic: articles.topic,
  publishedAt: articles.publishedAt,
}
