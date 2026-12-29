import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs } from '@tests/support/utils/account.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { queryRows } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { NOTIFICATIONS } from '@tests/support/utils/notifications.constants'
import {
  FULL_PRICE,
  PICKUP_ORDER,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
} from '@tests/support/utils/orders.utils'
import {
  createReview,
  insertOrder,
  registerBuyer,
} from '@tests/support/utils/reviews.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const BUYER = {
  name: 'Zelda',
  lastName: 'Quimby',
  email: 'zelda@example.com',
  phone: '12025550199',
  message: 'Secret words of the buyer',
}

describe('the answer about notifications', () => {
  let app: INestApplication
  let admin: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()

    admin = await createOrderProducts(app)

    await app
      .get(DatabaseService)
      .db.$client.query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  test('has nothing about a buyer', async () => {
    acceptCaptcha()
    acceptEveryCall()

    const { name, email, phone, message } = BUYER
    const sender = { name, email, message }

    const size = await findSizeId(app, 'Green', 40)

    await placeOrder(app, size, {
      ...PICKUP_ORDER,
      expectedTotal: FULL_PRICE,
      firstName: name,
      lastName: BUYER.lastName,
      email,
      phone,
      comment: message,
    })

    await sendQuery(
      app,
      'mutation ($input: ContactRequestInput!) { createContactRequest(input: $input) }',
      { input: sender },
    )

    await sendQuery(
      app,
      'mutation ($input: IndividualOrderInput!) { createIndividualOrder(input: $input) }',
      { input: { ...sender, phone } },
    )

    const [product] = await queryRows<{ id: string }>(
      app.get(DatabaseService),
      "select id from products where slug = 'forum'",
    )

    const buyer = await registerBuyer(app, 'review@example.com', name)

    await insertOrder(app, 'review@example.com', product?.id ?? '')

    await createReview(app, buyer, product?.id ?? '', { text: message })

    const reply = JSON.stringify(
      await askAs(app, admin, NOTIFICATIONS, { input: {} }),
    )

    expect(reply.match(/"event"/g)).toHaveLength(4)

    for (const value of [...Object.values(BUYER), 'review@example.com']) {
      expect(reply).not.toContain(value)
    }
  })
})
