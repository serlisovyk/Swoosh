import { sql } from 'drizzle-orm'
import { integer, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core'
import {
  CATEGORY_NAME_INDEX,
  CATEGORY_SLUG_INDEX,
} from './categories.constants'

export const categories = pgTable(
  'categories',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    slug: text().notNull(),
    position: integer().notNull(),
  },
  (table) => [
    uniqueIndex(CATEGORY_NAME_INDEX).on(sql`lower(${table.name})`),
    uniqueIndex(CATEGORY_SLUG_INDEX).on(table.slug),
  ],
)
