import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { INDIVIDUAL_ORDER_STATUS } from './individual-orders.constants'

export const individualOrderStatus = pgEnum(
  'individual_order_status',
  INDIVIDUAL_ORDER_STATUS,
)

export const individualOrders = pgTable(
  'individual_orders',
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    phone: text().notNull(),
    email: text().notNull(),
    message: text(),
    status: individualOrderStatus()
      .notNull()
      .default(INDIVIDUAL_ORDER_STATUS.NEW),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index('individual_orders_status_index').on(table.status)],
)
