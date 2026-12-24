import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { products } from '@/modules/products/products.tables'
import { users } from '@/modules/users/users.tables'
import { REVIEW_AUTHOR_INDEX, REVIEW_STATUS } from './reviews.constants'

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
