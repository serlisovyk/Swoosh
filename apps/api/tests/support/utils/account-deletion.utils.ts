import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { selectRows } from './orders.utils'
import { ADMIN_EMAIL, EMAIL } from './account-deletion.constants'

export async function emptyShopOfBuyers(app: INestApplication): Promise<void> {
  const { db } = app.get(DatabaseService)

  await db.$client.query('delete from orders')
  await db.$client.query('delete from carts')
  await db.$client.query('delete from pgboss.job')
  await db.$client.query(`delete from users where email <> '${ADMIN_EMAIL}'`)
  await db.$client.query('update product_sizes set stock = 5')
  await db.$client.query("update users set role = 'ADMIN'")
}

export function findBuyers(app: INestApplication): Promise<unknown[]> {
  return selectRows(app, `select from users where email = '${EMAIL}'`)
}

export function findStock(app: INestApplication): Promise<unknown[]> {
  return selectRows(app, 'select id, stock from product_sizes order by id')
}
