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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_ORDER_LIST,
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PAGE = { page: 1, pageSize: 20 }

function listed(...ids: string[]): object {
  return {
    data: {
      adminOrders: { total: ids.length, items: ids.map((id) => ({ id })) },
    },
  }
}

describe('the list of orders of the admin panel', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'White', 42.5)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await query('update product_sizes set stock = 50')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  function order(changes: object = {}): Promise<string> {
    const input = {
      ...PICKUP_ORDER,
      expectedTotal: REDUCED_PRICE,
      ...changes,
    }

    return placeOrder(app, size, input)
  }

  async function change(id: string, assignments: string): Promise<void> {
    await query(`update orders set ${assignments} where id = $1`, [id])
  }

  function ask(input: object = {}, cookie = admin): Promise<unknown> {
    const variables = { input: { ...PAGE, ...input } }

    return askAs(app, cookie, ADMIN_ORDER_LIST, variables)
  }

  describe('filters', () => {
    let cash: string
    let card: string
    let paid: string
    let unpaid: string

    beforeEach(async () => {
      cash = await order()
      card = await order()
      paid = await order()
      unpaid = await order()

      await change(card, `payment_method = 'CARD_ON_RECEIPT'`)
      await change(
        paid,
        `payment_method = 'ONLINE', payment_status = 'PAID',
         delivery_method = 'COURIER'`,
      )
      await change(
        unpaid,
        `payment_method = 'ONLINE', payment_status = 'UNPAID'`,
      )
    })

    test('keeps the orders of a payment status', async () => {
      expect(await ask({ paymentStatus: 'PAID' })).toMatchObject(listed(paid))
      expect(await ask({ paymentStatus: 'UNPAID' })).toMatchObject(
        listed(unpaid),
      )
      expect(await ask({ paymentStatus: 'REFUNDED' })).toMatchObject(listed())
    })

    test('keeps the orders of a payment method', async () => {
      expect(await ask({ paymentMethod: 'CASH' })).toMatchObject(listed(cash))
      expect(await ask({ paymentMethod: 'CARD_ON_RECEIPT' })).toMatchObject(
        listed(card),
      )
      expect(await ask({ paymentMethod: 'ONLINE' })).toMatchObject(
        listed(unpaid, paid),
      )
    })

    test('keeps the orders of a delivery method', async () => {
      expect(await ask({ deliveryMethod: 'COURIER' })).toMatchObject(
        listed(paid),
      )
      expect(await ask({ deliveryMethod: 'PICKUP' })).toMatchObject(
        listed(unpaid, card, cash),
      )
    })

    test('applies two filters together', async () => {
      const input = { paymentMethod: 'ONLINE', deliveryMethod: 'PICKUP' }

      expect(await ask(input)).toMatchObject(listed(unpaid))
    })

    test('takes null as no filter', async () => {
      const input = {
        paymentStatus: null,
        paymentMethod: null,
        deliveryMethod: null,
      }

      expect(await ask(input)).toMatchObject(listed(unpaid, paid, card, cash))
    })
  })

  test('refuses a buyer who asks to filter and sort', async () => {
    const cookie = await registerCustomer(app, 'buyer@example.com', 'secret123')

    const body = await ask({ paymentMethod: 'CASH' }, cookie)

    expect(body).toMatchObject(refusal('FORBIDDEN'))
  })
})
