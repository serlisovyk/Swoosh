import { asc, desc, sql } from 'drizzle-orm'
import {
  check,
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
import { products } from '@/modules/catalog/products/products.tables'
import { users } from '@/modules/identity/users/users.tables'
import type { StoredPhotoSize } from '@/modules/platform/photos'
import { PHOTO_STATE } from '@/modules/platform/photos/photos.enums'
import { photoState } from '@/modules/platform/photos/photos.tables'
import { files } from '@/modules/platform/uploads/uploads.tables'
import { REVIEW_SORT, REVIEW_STATUS } from './reviews.enums'
import { REVIEW_AUTHOR_INDEX } from './reviews.constants'

export const reviewStatus = pgEnum('review_status', REVIEW_STATUS)

export const reviews = pgTable(
  'reviews',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    rating: integer().notNull(),
    text: text().notNull(),
    authorName: text('author_name'),
    status: reviewStatus().notNull().default(REVIEW_STATUS.PENDING),
    version: integer().notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex(REVIEW_AUTHOR_INDEX).on(table.userId, table.productId),
    index('reviews_product_id_index').on(
      table.productId,
      table.status,
      table.createdAt,
      table.id,
    ),
    index('reviews_status_index').on(table.status, table.updatedAt, table.id),
    check('reviews_rating_check', sql`${table.rating} between 1 and 5`),
  ],
)

export const reviewPhotos = pgTable(
  'review_photos',
  {
    id: uuid().primaryKey().defaultRandom(),
    reviewId: uuid('review_id')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    fileId: uuid('file_id')
      .notNull()
      .references(() => files.id),
    position: integer().notNull(),
    state: photoState().notNull().default(PHOTO_STATE.PENDING),
    sizes: jsonb().$type<StoredPhotoSize[]>().notNull().default([]),
  },
  (table) => [
    uniqueIndex('review_photos_file_id_unique').on(table.fileId),
    index('review_photos_review_id_index').on(table.reviewId),
  ],
)

const NEWEST_FIRST = [desc(reviews.createdAt), desc(reviews.id)]

export const ORDER_BY_SORT = {
  [REVIEW_SORT.NEWEST]: NEWEST_FIRST,
  [REVIEW_SORT.HIGHEST_RATING]: [desc(reviews.rating), ...NEWEST_FIRST],
  [REVIEW_SORT.LOWEST_RATING]: [asc(reviews.rating), ...NEWEST_FIRST],
}
