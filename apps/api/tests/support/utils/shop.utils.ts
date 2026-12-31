import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { CENTRAL_SHOP_ID, GARDEN_SHOP_ID } from './shop.constants'

export async function runSql(
  app: INestApplication,
  text: string,
  values: unknown[] = [],
): Promise<void> {
  await app.get(DatabaseService).db.$client.query(text, values)
}

export async function restoreShopData(app: INestApplication): Promise<void> {
  await runSql(
    app,
    `update shop_settings set phone = '555-0147', email = 'hello@example.com',
     courier_price = 1000, free_courier_from = 15000`,
  )
  await runSql(
    app,
    `update pickup_shops set name = 'Swoosh Central',
     address = '12 Central Street',
     opening_hours = 'Daily from 10 AM to 10 PM', closed_at = null
     where id = $1`,
    [CENTRAL_SHOP_ID],
  )
  await runSql(
    app,
    `update pickup_shops set name = 'Swoosh Garden',
     address = '45 Garden Street',
     opening_hours = 'Daily from 11 AM to 9 PM', closed_at = null
     where id = $1`,
    [GARDEN_SHOP_ID],
  )
}
