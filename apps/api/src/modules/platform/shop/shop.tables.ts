import {
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { PICKUP_SHOP_NAME_INDEX } from './shop.constants'

export const shopSettings = pgTable('shop_settings', {
  id: uuid().primaryKey(),
  phone: text().notNull(),
  email: text().notNull(),
  courierPrice: integer('courier_price').notNull(),
  freeCourierFrom: integer('free_courier_from').notNull(),
})

export const pickupShops = pgTable(
  'pickup_shops',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    address: text().notNull(),
    openingHours: text('opening_hours').notNull(),
    closedAt: timestamp('closed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex(PICKUP_SHOP_NAME_INDEX).on(table.name)],
)
