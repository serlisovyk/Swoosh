import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { categories } from '@/modules/catalog/categories/categories.tables'
import type { StoredPhotoSize } from '@/modules/platform/photos'
import { PHOTO_STATE } from '@/modules/platform/photos/photos.enums'
import { photoState } from '@/modules/platform/photos/photos.tables'
import { files } from '@/modules/platform/uploads/uploads.tables'
import { PRODUCT_GENDER } from './products.enums'
import {
  COLOR_NAME_INDEX,
  PRODUCT_CATEGORY_KEY,
  PRODUCT_OLD_PRICE_CHECK,
  PRODUCT_PRICE_CHECK,
  PRODUCT_PUBLISHED_AT_CHECK,
  PRODUCT_SLUG_INDEX,
  SIZE_INDEX,
  STOCK_CHECK,
} from './products.constants'

export const productGender = pgEnum('product_gender', PRODUCT_GENDER)

export const products = pgTable(
  'products',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    slug: text().notNull(),
    description: text().notNull(),
    price: integer().notNull(),
    oldPrice: integer('old_price'),
    material: text(),
    gender: productGender().notNull(),
    country: text(),
    releaseYear: integer('release_year'),
    categoryId: uuid('category_id').notNull(),
    isHit: boolean('is_hit').notNull(),
    isNew: boolean('is_new').notNull(),
    isWithdrawn: boolean('is_withdrawn').notNull().default(false),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    version: integer().notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex(PRODUCT_SLUG_INDEX).on(table.slug),
    index('products_category_id_index').on(table.categoryId),
    index('products_gender_index').on(table.gender),
    index('products_created_at_index').on(table.createdAt, table.id),
    index('products_published_at_index').on(table.publishedAt, table.id),
    index('products_price_index').on(table.price, table.id),
    foreignKey({
      name: PRODUCT_CATEGORY_KEY,
      columns: [table.categoryId],
      foreignColumns: [categories.id],
    }),
    check(PRODUCT_PRICE_CHECK, sql`${table.price} > 0`),
    check(PRODUCT_OLD_PRICE_CHECK, sql`${table.oldPrice} > ${table.price}`),
    check(
      PRODUCT_PUBLISHED_AT_CHECK,
      sql`${table.isWithdrawn} or ${table.publishedAt} is not null`,
    ),
  ],
)

export const productColors = pgTable(
  'product_colors',
  {
    id: uuid().primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    name: text().notNull(),
    hex: text().notNull(),
  },
  (table) => [
    uniqueIndex(COLOR_NAME_INDEX).on(
      table.productId,
      sql`lower(${table.name})`,
    ),
  ],
)

export const productSizes = pgTable(
  'product_sizes',
  {
    id: uuid().primaryKey().defaultRandom(),
    colorId: uuid('color_id')
      .notNull()
      .references(() => productColors.id, { onDelete: 'cascade' }),
    size: numeric({ precision: 3, scale: 1, mode: 'number' }).notNull(),
    stock: integer().notNull().default(0),
  },
  (table) => [
    uniqueIndex(SIZE_INDEX).on(table.colorId, table.size),
    check(STOCK_CHECK, sql`${table.stock} >= 0`),
  ],
)

export const productPhotos = pgTable(
  'product_photos',
  {
    id: uuid().primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    fileId: uuid('file_id')
      .notNull()
      .references(() => files.id),
    alt: text().notNull(),
    position: integer().notNull(),
    state: photoState().notNull().default(PHOTO_STATE.PENDING),
    sizes: jsonb().$type<StoredPhotoSize[]>().notNull().default([]),
  },
  (table) => [
    uniqueIndex('product_photos_file_id_unique').on(table.fileId),
    index('product_photos_product_id_index').on(table.productId),
  ],
)
