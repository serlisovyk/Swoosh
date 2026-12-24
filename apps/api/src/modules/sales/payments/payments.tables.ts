import { sql } from 'drizzle-orm'
import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core'
import { orders } from '@/modules/sales/orders/orders.tables'
import { PAYMENT_SESSION_STATUS } from './payments.constants'

export const paymentSessionStatus = pgEnum(
  'payment_session_status',
  PAYMENT_SESSION_STATUS,
)

export const payments = pgTable(
  'payments',
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    status: paymentSessionStatus()
      .notNull()
      .default(PAYMENT_SESSION_STATUS.OPEN),
    amount: integer().notNull(),
    sessionId: text('session_id').unique(),
    url: text(),
    paymentIntentId: text('payment_intent_id'),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('payments_order_id_index').on(table.orderId),
    index('payments_payment_intent_id_index').on(table.paymentIntentId),
    uniqueIndex('payments_open_order_id_index')
      .on(table.orderId)
      .where(sql`${table.status} = '${sql.raw(PAYMENT_SESSION_STATUS.OPEN)}'`),
  ],
)
