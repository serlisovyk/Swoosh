import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { sendQuery } from '@tests/support/utils/app.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  CENTRAL_SHOP_ID,
  GARDEN_SHOP_ID,
} from '@tests/support/utils/shop.constants'
import { restoreShopData } from '@tests/support/utils/shop.utils'

const DELIVERY = `{
  delivery {
    shops { id name address openingHours }
    courierPrice
    freeCourierFrom
  }
}`

describe('delivery query', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
  })

  afterAll(async () => {
    await restoreShopData(app)

    await app.close()
  })

  test('gives anyone both shops and the price of the courier', async () => {
    const shop = {
      name: expect.any(String),
      address: expect.any(String),
      openingHours: expect.any(String),
    }

    expect(await sendQuery(app, DELIVERY)).toEqual({
      data: {
        delivery: {
          shops: [
            { id: CENTRAL_SHOP_ID, ...shop },
            { id: GARDEN_SHOP_ID, ...shop },
          ],
          courierPrice: 1000,
          freeCourierFrom: 15_000,
        },
      },
    })
  })

  test('gives the prices as they are now and only the open shops', async () => {
    const { $client } = app.get(DatabaseService).db

    await $client.query(
      'update shop_settings set courier_price = 700, free_courier_from = 0',
    )
    await $client.query(
      'update pickup_shops set closed_at = now() where id = $1',
      [CENTRAL_SHOP_ID],
    )

    expect(await sendQuery(app, DELIVERY)).toMatchObject({
      data: {
        delivery: {
          shops: [{ id: GARDEN_SHOP_ID }],
          courierPrice: 700,
          freeCourierFrom: 0,
        },
      },
    })
  })
})
