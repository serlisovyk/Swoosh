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
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  confirmEmail,
  createOrderProducts,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { UNKNOWN_ID } from '@tests/support/utils/products.constants'
import { findId } from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const CUSTOMER = `query ($id: ID!) {
  customer(id: $id) {
    id email name phone role createdAt emailConfirmedAt
    orderCount leftOutOrderCount orderTotal
  }
}`

const CUSTOMER_ORDERS = `query ($id: ID!, $input: CustomerOrdersInput!) {
  customerOrders(id: $id, input: $input) { total items { id total } }
}`

const EMAIL = PICKUP_ORDER.email

const PASSWORD = 'secret123'

function counted(
  orderCount: number,
  leftOutOrderCount: number,
  orderTotal: number,
): object {
  return {
    data: { customer: { orderCount, leftOutOrderCount, orderTotal } },
  }
}

function listed(total: number, ...ids: string[]): object {
  return {
    data: { customerOrders: { total, items: ids.map((id) => ({ id })) } },
  }
}

describe('a buyer in the admin panel', () => {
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

  function register(email = EMAIL): Promise<string> {
    return registerCustomer(app, email, PASSWORD)
  }

  function findAccountId(email = EMAIL): Promise<string> {
    return findId(app, 'select id from users where email = $1', email)
  }

  function order(cookie = '', changes: object = {}): Promise<string> {
    const input = {
      ...PICKUP_ORDER,
      expectedTotal: REDUCED_PRICE,
      ...changes,
    }

    return placeOrder(app, size, input, cookie)
  }

  async function change(id: string, assignments: string): Promise<void> {
    await query(`update orders set ${assignments} where id = $1`, [id])
  }

  function askCustomer(id: string, cookie = admin): Promise<unknown> {
    return askAs(app, cookie, CUSTOMER, { id })
  }

  function askOrders(
    id: string,
    input: object = {},
    cookie = admin,
  ): Promise<unknown> {
    return askAs(app, cookie, CUSTOMER_ORDERS, { id, input })
  }

  test('gives the account', async () => {
    await register()
    await query(
      `update users set name = 'Jane Doe', phone = '12025550123' where email = $1`,
      [EMAIL],
    )

    const id = await findAccountId()

    expect(await askCustomer(id)).toEqual({
      data: {
        customer: {
          id,
          email: EMAIL,
          name: 'Jane Doe',
          phone: '12025550123',
          role: 'USER',
          createdAt: expect.any(String),
          emailConfirmedAt: null,
          orderCount: 0,
          leftOutOrderCount: 0,
          orderTotal: 0,
        },
      },
    })
    expect(await askOrders(id)).toEqual(listed(0))
  })

  test('counts every order and sums those that are not cancelled or refunded', async () => {
    const buyer = await register()

    await order(buyer)
    const completed = await order(buyer)
    const sent = await order(buyer)
    const cancelled = await order(buyer)
    const refunded = await order(buyer)
    const refunding = await order(buyer)
    const failed = await order(buyer)

    await change(completed, `status = 'COMPLETED'`)
    await change(
      sent,
      `status = 'SENT', promo_code = 'SALE', promo_discount = 900,
       delivery_price = 500`,
    )
    await change(cancelled, `status = 'CANCELLED'`)
    await change(refunded, `status = 'COMPLETED', payment_status = 'REFUNDED'`)
    await change(refunding, `payment_status = 'REFUNDING'`)
    await change(
      failed,
      `status = 'COMPLETED', payment_status = 'REFUND_FAILED'`,
    )

    const id = await findAccountId()

    const total = 4 * REDUCED_PRICE - 900 + 500

    expect(await askCustomer(id)).toMatchObject(counted(7, 3, total))
    expect(await askOrders(id)).toMatchObject({
      data: { customerOrders: { total: 7 } },
    })
  })

  test('gives the orders of the account, the newest first, in pages', async () => {
    const buyer = await register()
    const first = await order(buyer)
    const second = await order(buyer)
    const third = await order(buyer)

    const id = await findAccountId()

    expect(await askOrders(id, { pageSize: 2 })).toMatchObject(
      listed(3, third, second),
    )
    expect(await askOrders(id, { page: 2, pageSize: 2 })).toMatchObject(
      listed(3, first),
    )
    expect(await askOrders(id, { pageSize: 1 })).toEqual({
      data: {
        customerOrders: {
          total: 3,
          items: [{ id: third, total: REDUCED_PRICE }],
        },
      },
    })
  })

  test('takes the guest orders in once the email is confirmed', async () => {
    await register()
    const guestOrder = await order()

    const id = await findAccountId()

    expect(await askCustomer(id)).toMatchObject(counted(0, 0, 0))
    expect(await askOrders(id)).toEqual(listed(0))

    await confirmEmail(app, EMAIL)

    expect(await askCustomer(id)).toMatchObject(counted(1, 0, REDUCED_PRICE))
    expect(await askOrders(id)).toMatchObject(listed(1, guestOrder))
  })

  test('leaves out the orders of other people', async () => {
    const other = await register('zoe@example.com')
    await order(other)
    await order('', { email: 'guest@example.com' })

    await register()
    await confirmEmail(app, EMAIL)

    const id = await findAccountId()

    expect(await askCustomer(id)).toMatchObject(counted(0, 0, 0))
    expect(await askOrders(id)).toEqual(listed(0))
  })

  test('opens an account of the staff', async () => {
    const buyer = await register()
    await order(buyer)
    await query(`update users set role = 'MANAGER' where email = $1`, [EMAIL])

    const id = await findAccountId()

    expect(await askCustomer(id)).toMatchObject({
      data: { customer: { role: 'MANAGER', orderCount: 1 } },
    })
  })

  test.each([
    ['an unknown', UNKNOWN_ID, 'NOT_FOUND'],
    ['a wrong', 'first', 'BAD_REQUEST'],
  ])('answers %s id with a refusal', async (_, id, code) => {
    expect(await askCustomer(id)).toMatchObject(refusal(code))
    expect(await askOrders(id)).toMatchObject(refusal(code))
  })

  test('has no page of a deleted account, whose orders stay', async () => {
    const buyer = await register()
    await order(buyer)

    const id = await findAccountId()

    await query('delete from users where id = $1', [id])

    expect(await askCustomer(id)).toMatchObject(refusal('NOT_FOUND'))
    expect(await askOrders(id)).toMatchObject(refusal('NOT_FOUND'))
  })

  test.each([
    ['a guest', undefined, 'UNAUTHORIZED'],
    ['a buyer', 'USER', 'FORBIDDEN'],
    ['a manager', 'MANAGER', 'FORBIDDEN'],
  ])('refuses %s', async (_, role, code) => {
    const cookie = await register()
    await query('update users set role = $1 where email = $2', [
      role ?? 'USER',
      EMAIL,
    ])

    const id = await findAccountId()
    const sent = role ? cookie : ''

    expect(await askCustomer(id, sent)).toMatchObject(refusal(code))
    expect(await askOrders(id, {}, sent)).toMatchObject(refusal(code))
  })
})
