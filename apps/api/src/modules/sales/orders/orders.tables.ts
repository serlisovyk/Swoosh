import {
  bigint,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import {
  products,
  productSizes,
} from '@/modules/catalog/products/products.tables'
import { users } from '@/modules/identity/users/users.tables'
import { pickupShops } from '@/modules/platform/shop/shop.tables'
import { DELIVERY_METHOD } from '@/modules/sales/delivery/delivery.enums'
import { promoCodes } from '@/modules/sales/promo-codes/promo-codes.tables'
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from './orders.enums'
import { FIRST_ORDER_NUMBER } from './orders.constants'

export const orderStatus = pgEnum('order_status', ORDER_STATUS)

export const paymentMethod = pgEnum('payment_method', PAYMENT_METHOD)

export const paymentStatus = pgEnum('payment_status', PAYMENT_STATUS)

export const deliveryMethod = pgEnum('delivery_method', DELIVERY_METHOD)

export const orders = pgTable(
  'orders',
  {
    id: uuid().primaryKey().defaultRandom(),
    number: integer()
      .notNull()
      .generatedAlwaysAsIdentity({ startWith: FIRST_ORDER_NUMBER }),
    requestId: uuid('request_id').notNull().unique(),
    accessToken: text('access_token').notNull().unique(),
    userId: uuid('user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    status: orderStatus().notNull().default(ORDER_STATUS.PROCESSING),
    paymentMethod: paymentMethod('payment_method').notNull(),
    paymentStatus: paymentStatus('payment_status'),
    paymentStatusCheckedAt: timestamp('payment_status_checked_at', {
      withTimezone: true,
    })
      .notNull()
      .defaultNow(),
    deliveryMethod: deliveryMethod('delivery_method').notNull(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    email: text().notNull(),
    phone: text().notNull(),
    comment: text(),
    shopId: uuid('shop_id').references(() => pickupShops.id),
    shopName: text('shop_name'),
    shopAddress: text('shop_address'),
    company: text(),
    region: text(),
    city: text(),
    street: text(),
    house: text(),
    postalCode: text('postal_code'),
    promoCode: text('promo_code'),
    promoCodeId: uuid('promo_code_id').references(() => promoCodes.id),
    promoDiscount: bigint('promo_discount', { mode: 'number' }).notNull(),
    deliveryPrice: integer('delivery_price').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    statusChangedAt: timestamp('status_changed_at', { withTimezone: true }),
    statusChangedBy: uuid('status_changed_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    note: text(),
    noteVersion: integer('note_version').notNull().default(1),
    cancellationReason: text('cancellation_reason'),
  },
  (table) => [
    index('orders_user_id_index').on(table.userId),
    index('orders_email_index').on(table.email),
    index('orders_shop_id_index').on(table.shopId),
    index('orders_status_index').on(table.status),
    index('orders_payment_status_index').on(
      table.paymentStatus,
      table.paymentStatusCheckedAt,
    ),
    index('orders_created_at_index').on(table.createdAt, table.id),
    index('orders_promo_code_id_index').on(table.promoCodeId),
    index('orders_status_changed_by_index').on(table.statusChangedBy),
  ],
)

export const orderItems = pgTable(
  'order_items',
  {
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id),
    sizeId: uuid('size_id').references(() => productSizes.id, {
      onDelete: 'set null',
    }),
    name: text().notNull(),
    slug: text().notNull(),
    color: text().notNull(),
    size: numeric({ precision: 3, scale: 1, mode: 'number' }).notNull(),
    price: integer().notNull(),
    oldPrice: integer('old_price'),
    quantity: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.orderId, table.position] }),
    index('order_items_product_id_index').on(table.productId),
    index('order_items_size_id_index').on(table.sizeId),
  ],
)
