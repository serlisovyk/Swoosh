import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { findId, insertCategory } from './products.utils'
import { insertReviews } from './ratings.utils'
import type { DayOrder } from './bot.types'

async function insertDayOrder(
  app: INestApplication,
  productId: string,
  {
    prices,
    quantity = 1,
    promoDiscount = 0,
    deliveryPrice = 0,
    status = 'PROCESSING',
    paymentStatus = null,
    daysAgo = 0,
  }: DayOrder,
): Promise<void> {
  const { $client } = app.get(DatabaseService).db

  await $client.query(
    `with placed as (
       insert into orders (request_id, access_token, status, payment_method,
         delivery_method, first_name, last_name, email, phone, promo_discount,
         delivery_price, created_at, payment_status)
       values ($1, $2, $3, 'CASH', 'PICKUP', 'Jane', 'Doe', 'jane@example.com',
         '12025550123', $4, $5, now() - make_interval(days => $6), $10)
       returning id
     )
     insert into order_items (order_id, position, product_id, name, slug, color,
       size, price, old_price, quantity)
     select id, number - 1, $7, 'Air Max', 'air-max', 'White', 42, price,
       price + 2000, $8
     from placed, unnest($9::int[]) with ordinality as line (price, number)`,
    [
      randomUUID(),
      randomUUID(),
      status,
      promoDiscount,
      deliveryPrice,
      daysAgo,
      productId,
      quantity,
      prices,
      paymentStatus,
    ],
  )
}

export async function seedDay(app: INestApplication): Promise<void> {
  const { $client } = app.get(DatabaseService).db

  const productId = await findId(
    app,
    `insert into products (name, slug, description, price, gender, category_id,
       is_hit, is_new, published_at)
     values ('Air Max', 'air-max', 'A pair', 10000, 'UNISEX', $1, false, false,
       now())
     returning id`,
    await insertCategory(app, 'Running', 'running'),
  )

  await insertReviews(app, productId, [5, 4], 'PENDING')
  await insertReviews(app, productId, [5])

  await $client.query(`
    insert into users (email, password_hash, role, created_at)
    values ('old@example.com', 'hash', 'USER', now() - interval '1 day');

    insert into individual_orders (name, phone, email, status)
    values ('Jane', '12025550123', 'jane@example.com', 'NEW'),
      ('Jane', '12025550123', 'jane@example.com', 'SPAM');
  `)

  await insertDayOrder(app, productId, {
    prices: [10_000, 2500],
    quantity: 2,
    promoDiscount: 1000,
    deliveryPrice: 1500,
  })
  await insertDayOrder(app, productId, {
    prices: [38_500],
    status: 'COMPLETED',
    paymentStatus: 'REFUND_FAILED',
  })
  await insertDayOrder(app, productId, {
    prices: [9900],
    paymentStatus: 'REFUNDING',
  })
  await insertDayOrder(app, productId, {
    prices: [9900],
    status: 'COMPLETED',
    paymentStatus: 'REFUNDED',
  })
  await insertDayOrder(app, productId, { prices: [9900], status: 'CANCELLED' })
  await insertDayOrder(app, productId, { prices: [9900], daysAgo: 1 })
}
