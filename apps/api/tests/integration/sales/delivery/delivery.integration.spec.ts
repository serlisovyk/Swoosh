import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'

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
    app = await createTestApp()
  })

  afterAll(async () => {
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
            { id: 'central', ...shop },
            { id: 'garden', ...shop },
          ],
          courierPrice: 1000,
          freeCourierFrom: 15_000,
        },
      },
    })
  })
})
