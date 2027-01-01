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

export async function insertStockedProduct(
  app: INestApplication,
  slug: string,
  stocks: number[],
  state: 'on-sale' | 'withdrawn' | 'draft' = 'on-sale',
): Promise<void> {
  await app.get(DatabaseService).db.$client.query(
    `with product as (
       insert into products (name, slug, description, price, gender,
         category_id, is_hit, is_new, is_withdrawn, published_at)
       select $1, $1, 'A pair', 10000, 'UNISEX', id, false, false, $3,
         case when $4 then now() end
       from categories
       limit 1
       returning id
     ), color as (
       insert into product_colors (product_id, name, hex)
       select id, 'White', '#ffffff' from product
       returning id
     )
     insert into product_sizes (color_id, size, stock)
     select id, 39 + number, stock
     from color, unnest($2::int[]) with ordinality as size (stock, number)`,
    [slug, stocks, state !== 'on-sale', state !== 'draft'],
  )
}
