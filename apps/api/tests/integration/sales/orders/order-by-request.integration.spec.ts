import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { ORDER_BY_REQUEST_LIMIT } from '@/modules/sales/orders/orders.constants'
import { registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  FULL_PRICE,
  ORDER_BY_REQUEST,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const REQUEST_ID = '22222222-2222-4222-8222-222222222222'

describe('order of a request id', () => {
  let app: INestApplication
  let database: DatabaseService
  let sizeId: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    sizeId = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await database.db.$client.query('delete from orders')
    await database.db.$client.query('update product_sizes set stock = 5')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  async function order(cookie = ''): Promise<unknown> {
    const cart = await addToCart(app, sizeId, 1, cookie)

    const input = {
      ...PICKUP_ORDER,
      paymentMethod: 'ONLINE',
      requestId: REQUEST_ID,
      expectedTotal: FULL_PRICE,
    }

    const { body } = await sendOrder(app, input, cookie || cart.cookie)

    return body
  }

  function ask(requestId: string): Promise<unknown> {
    return sendQuery(app, ORDER_BY_REQUEST, { input: { requestId } })
  }

  test('gives a guest the order they made', async () => {
    const created = await order()

    expect(created).toMatchObject({
      data: { createOrder: { total: FULL_PRICE, paymentStatus: 'UNPAID' } },
    })
    expect(JSON.stringify(await ask(REQUEST_ID))).toBe(
      JSON.stringify(created).replace('createOrder', 'orderByRequest'),
    )
  })

  test('tells that the order is paid', async () => {
    await order()

    await database.db.$client.query("update orders set payment_status = 'PAID'")

    expect(await ask(REQUEST_ID)).toMatchObject({
      data: { orderByRequest: { paymentStatus: 'PAID' } },
    })
  })

  test('still gives the order of a deleted account', async () => {
    const email = 'john@example.com'
    const cookie = await registerCustomer(app, email, 'secret123')

    await order(cookie)

    await database.db.$client.query('delete from users where email = $1', [
      email,
    ])

    expect(await ask(REQUEST_ID)).toMatchObject({
      data: { orderByRequest: { total: FULL_PRICE } },
    })
  })

  test.each(['email', 'phone', 'address'])(
    'does not offer the %s of the buyer',
    async (field) => {
      const query = ORDER_BY_REQUEST.replace('total', `total ${field}`)

      const answer = await sendQuery(app, query, {
        input: { requestId: REQUEST_ID },
      })

      expect(answer).toMatchObject({
        errors: [{ extensions: { code: 'BAD_REQUEST' } }],
      })
    },
  )

  test('finds no order of an unknown request id', async () => {
    await order()

    expect(await ask(randomUUID())).toMatchObject({
      errors: [{ extensions: { code: 'NOT_FOUND' } }],
    })
  })

  test('refuses a request id that is not a UUID', async () => {
    expect(await ask('first')).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { requestId: 'INVALID' },
          },
        },
      ],
    })
  })

  test('takes as many calls a minute as a waiting page needs', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < ORDER_BY_REQUEST_LIMIT.limit; call += 1) {
      expect(await ask(REQUEST_ID)).toMatchObject({
        errors: [{ extensions: { code: 'NOT_FOUND' } }],
      })
    }

    expect(await ask(REQUEST_ID)).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS' } }],
    })
  })
})
