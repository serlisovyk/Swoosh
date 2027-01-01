import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { sendQuery } from './app.utils'
import { findId, insertCategory } from './products.utils'
import { STATISTICS } from './statistics.constants'
import type { PlacedOrder } from './statistics.types'

export async function insertOrderedProduct(
  app: INestApplication,
): Promise<string> {
  const categoryId = await insertCategory(app, 'Running', 'running')

  return findId(
    app,
    `insert into products (name, slug, description, price, gender, category_id,
       is_hit, is_new, published_at)
     values ('Air Max', 'air-max', 'A pair', 10000, 'UNISEX', $1, false, false,
       now())
     returning id`,
    categoryId,
  )
}

export async function insertPlacedOrder(
  app: INestApplication,
  productId: string,
  {
    createdAt,
    price,
    quantity = 1,
    status = 'PROCESSING',
    paymentStatus = null,
    promoDiscount = 0,
    deliveryPrice = 0,
  }: PlacedOrder,
): Promise<string> {
  const { $client } = app.get(DatabaseService).db

  const { rows } = await $client.query<{ id: string }>(
    `with placed as (
       insert into orders (request_id, access_token, status, payment_method,
         payment_status, delivery_method, first_name, last_name, email, phone,
         promo_discount, delivery_price, created_at)
       values ($1, $2, $3, 'CASH', $4, 'PICKUP', 'Jane', 'Doe',
         'jane@example.com', '12025550123', $5, $6, $7)
       returning id
     ), items as (
       insert into order_items (order_id, position, product_id, name, slug,
         color, size, price, quantity)
       select id, 0, $8, 'Air Max', 'air-max', 'White', 42, $9, $10 from placed
     )
     select id from placed`,
    [
      randomUUID(),
      randomUUID(),
      status,
      paymentStatus,
      promoDiscount,
      deliveryPrice,
      createdAt,
      productId,
      price,
      quantity,
    ],
  )

  return rows[0]?.id ?? ''
}

export function askStatistics(
  app: INestApplication,
  days: number,
): Promise<unknown> {
  return sendQuery(app, STATISTICS, { days })
}
