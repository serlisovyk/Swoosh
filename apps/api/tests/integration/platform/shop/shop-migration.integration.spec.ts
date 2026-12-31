import { cp, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { DatabaseService } from '@/common/database'
import { createTestApp } from '@tests/support/utils/app.utils'
import { queryRows, resetDatabase } from '@tests/support/utils/database.utils'
import {
  CENTRAL_SHOP_ID,
  GARDEN_SHOP_ID,
} from '@tests/support/utils/shop.constants'

const INSERT_ORDER = `
  insert into orders (
    request_id, access_token, payment_method, delivery_method, first_name,
    last_name, email, phone, shop_name, shop_address, promo_discount,
    delivery_price
  )
  values (gen_random_uuid(), gen_random_uuid()::text, 'CASH', $1, 'Jane',
    'Doe', 'jane@example.com', '12025550123', $2, '1 Main Street', 0, 0)
`

describe('migration of the data of the shop', () => {
  let app: INestApplication
  let database: DatabaseService
  let folder: string

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)
    folder = await mkdtemp(join(tmpdir(), 'swoosh-migrations-'))

    await resetDatabase(database)
    await database.db.$client.query(`
      drop schema public, drizzle cascade;
      create schema public;
    `)

    const names = await readdir('drizzle')
    const shopData = names.find((name) => name.endsWith('_shop-data')) ?? ''

    for (const name of names.filter((earlier) => earlier < shopData)) {
      await cp(join('drizzle', name), join(folder, name), { recursive: true })
    }

    await migrate(database.db, { migrationsFolder: folder })
  })

  afterAll(async () => {
    await rm(folder, { recursive: true, force: true })

    await app.close()
  })

  test('gives an order from before it the shop of its name', async () => {
    const orders = [
      ['PICKUP', 'Swoosh Central'],
      ['PICKUP', 'Swoosh Garden'],
      ['PICKUP', 'Swoosh Gone'],
      ['COURIER', null],
    ]

    for (const order of orders) {
      await database.db.$client.query(INSERT_ORDER, order)
    }

    await migrate(database.db, { migrationsFolder: 'drizzle' })

    const rows = await queryRows(
      database,
      'select shop_name, shop_id from orders order by number',
    )

    expect(rows).toEqual([
      { shop_name: 'Swoosh Central', shop_id: CENTRAL_SHOP_ID },
      { shop_name: 'Swoosh Garden', shop_id: GARDEN_SHOP_ID },
      { shop_name: 'Swoosh Gone', shop_id: null },
      { shop_name: null, shop_id: null },
    ])
  })
})
