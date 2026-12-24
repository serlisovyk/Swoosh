import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import {
  PROMO_CODE_DISCOUNT_CHECK,
  PROMO_CODE_INDEX,
} from './promo-codes.constants'

export const promoCodes = pgTable(
  'promo_codes',
  {
    id: uuid().primaryKey().defaultRandom(),
    code: text().notNull(),
    percent: integer(),
    amount: integer(),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    minimumSum: integer('minimum_sum'),
    maxUses: integer('max_uses'),
    uses: integer().notNull().default(0),
    isActive: boolean('is_active').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex(PROMO_CODE_INDEX).on(table.code),
    check(
      PROMO_CODE_DISCOUNT_CHECK,
      sql`num_nonnulls(${table.percent}, ${table.amount}) = 1`,
    ),
  ],
)
