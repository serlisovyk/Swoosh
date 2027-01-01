import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { days } from '@/shared/utils'
import { insertReviews } from './ratings.utils'
import { insertOrderedProduct, insertPlacedOrder } from './statistics.utils'

export async function seedDay(app: INestApplication): Promise<void> {
  const { $client } = app.get(DatabaseService).db

  const productId = await insertOrderedProduct(app)

  await insertReviews(app, productId, [5, 4], 'PENDING')
  await insertReviews(app, productId, [5])

  await $client.query(`
    insert into users (email, password_hash, role, created_at)
    values ('old@example.com', 'hash', 'USER', now() - interval '1 day');

    insert into individual_orders (name, phone, email, status)
    values ('Jane', '12025550123', 'jane@example.com', 'NEW'),
      ('Jane', '12025550123', 'jane@example.com', 'SPAM');
  `)

  const createdAt = new Date().toISOString()
  const yesterday = new Date(Date.now() - days(1)).toISOString()

  await insertPlacedOrder(app, productId, {
    createdAt,
    price: 12_500,
    quantity: 2,
    promoDiscount: 1000,
    deliveryPrice: 1500,
  })
  await insertPlacedOrder(app, productId, {
    createdAt,
    price: 38_500,
    status: 'COMPLETED',
    paymentStatus: 'REFUND_FAILED',
  })
  await insertPlacedOrder(app, productId, {
    createdAt,
    price: 9900,
    paymentStatus: 'REFUNDING',
  })
  await insertPlacedOrder(app, productId, {
    createdAt,
    price: 9900,
    status: 'COMPLETED',
    paymentStatus: 'REFUNDED',
  })
  await insertPlacedOrder(app, productId, {
    createdAt,
    price: 9900,
    status: 'CANCELLED',
  })
  await insertPlacedOrder(app, productId, { createdAt: yesterday, price: 9900 })
}
