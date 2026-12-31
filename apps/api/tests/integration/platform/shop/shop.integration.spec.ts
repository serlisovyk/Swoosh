import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { sendQuery } from '@tests/support/utils/app.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_PICKUP_SHOPS,
  CENTRAL_SHOP_ID,
  GARDEN_SHOP_ID,
  SHOP_CONTACTS,
} from '@tests/support/utils/shop.constants'

describe('data of the shop at the start', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
  })

  afterAll(() => app.close())

  test('gives anyone the phone and the email', async () => {
    expect(await sendQuery(app, SHOP_CONTACTS)).toEqual({
      data: {
        shopContacts: { phone: '555-0147', email: 'hello@example.com' },
      },
    })
  })

  test('gives anyone both shops with their state', async () => {
    expect(await sendQuery(app, ADMIN_PICKUP_SHOPS)).toEqual({
      data: {
        adminPickupShops: [
          {
            id: CENTRAL_SHOP_ID,
            name: 'Swoosh Central',
            address: '12 Central Street',
            openingHours: 'Daily from 10 AM to 10 PM',
            isOpen: true,
          },
          {
            id: GARDEN_SHOP_ID,
            name: 'Swoosh Garden',
            address: '45 Garden Street',
            openingHours: 'Daily from 11 AM to 9 PM',
            isOpen: true,
          },
        ],
      },
    })
  })
})
