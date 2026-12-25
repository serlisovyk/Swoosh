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
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId, refusal } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  PICKUP_ORDER,
  UNKNOWN_ORDER_ID,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const STOCK = 5

function changed(status: string): object {
  return { data: { changeOrderStatus: { status } } }
}

const REFUSED = refusal('VALIDATION_FAILED', { status: 'INVALID' })

describe('changeOrderStatus', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let size: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from promo_codes')
    await query('delete from pgboss.job')
    await query("delete from users where email <> 'admin@example.com'")
    await query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  function order(): Promise<string> {
    const input = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

    return placeOrder(app, size, input)
  }

  function change(
    id: string,
    status: string,
    cookie = admin,
  ): Promise<unknown> {
    const variables = { id, input: { status } }

    return askAs(app, cookie, CHANGE_ORDER_STATUS, variables)
  }

  async function findStatus(): Promise<string> {
    const { rows } = await database.db.$client.query<{ status: string }>(
      'select status from orders',
    )

    return rows[0]?.status ?? ''
  }

  async function findStock(): Promise<unknown> {
    return selectRows(
      app,
      `select stock from product_sizes where id = '${size}'`,
    )
  }

  test.each(['COMPLETED', 'CANCELLED'])(
    'moves a processed order to %s and says who did it',
    async (status) => {
      const id = await order()

      const body = await change(id, status)

      expect(body).toMatchObject({
        data: {
          changeOrderStatus: {
            status,
            statusChangedAt: expect.any(String),
            statusChangedBy: { email: 'admin@example.com', name: null },
          },
        },
      })
    },
  )

  test.each([
    ['CANCELLED', 'COMPLETED'],
    ['CANCELLED', 'PROCESSING'],
    ['CANCELLED', 'CANCELLED'],
    ['COMPLETED', 'CANCELLED'],
    ['COMPLETED', 'PROCESSING'],
    ['COMPLETED', 'COMPLETED'],
  ])('refuses to move a %s order to %s', async (from, to) => {
    const id = await order()
    await change(id, from)
    const stock = await findStock()

    const body = await change(id, to)

    expect(body).toMatchObject(REFUSED)
    expect(await findStock()).toEqual(stock)
    expect(await findStatus()).toBe(from)
  })

  async function payAs(status: string): Promise<void> {
    await query(`update orders set payment_status = '${status}'`)
  }

  test.each([
    ['COMPLETED', 'UNPAID'],
    ['COMPLETED', 'REFUNDING'],
    ['COMPLETED', 'REFUNDED'],
    ['COMPLETED', 'REFUND_FAILED'],
    ['CANCELLED', 'PAID'],
  ])('refuses to make %s an order that is %s', async (status, payment) => {
    const id = await order()
    await payAs(payment)

    const body = await change(id, status)

    expect(body).toMatchObject(REFUSED)
    expect(await findStatus()).toBe('PROCESSING')
    expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
  })

  test.each([
    ['COMPLETED', 'PAID'],
    ['CANCELLED', 'UNPAID'],
    ['CANCELLED', 'REFUNDING'],
    ['CANCELLED', 'REFUNDED'],
    ['CANCELLED', 'REFUND_FAILED'],
  ])('makes %s an order that is %s', async (status, payment) => {
    const id = await order()
    await payAs(payment)

    expect(await change(id, status)).toMatchObject(changed(status))
  })

  test('refuses to move a processed order to PROCESSING', async () => {
    const id = await order()

    expect(await change(id, 'PROCESSING')).toMatchObject(REFUSED)
  })

  test.each(['COMPLETED', 'CANCELLED', 'PROCESSING'])(
    'answers %s for an unknown order with NOT_FOUND',
    async (status) => {
      const body = await change(UNKNOWN_ORDER_ID, status)

      expect(body).toMatchObject(refusal('NOT_FOUND'))
    },
  )

  test('lets a manager change a status', async () => {
    const id = await order()
    const manager = await registerCustomer(app, 'm@example.com', 'secret123')
    await query(
      "update users set role = 'MANAGER' where email = 'm@example.com'",
    )

    expect(await change(id, 'COMPLETED', manager)).toMatchObject(
      changed('COMPLETED'),
    )
  })

  test.each([
    ['a guest', false, 'UNAUTHORIZED'],
    ['a customer', true, 'FORBIDDEN'],
  ])('refuses %s', async (_name, isSigned, code) => {
    const id = await order()
    const cookie = isSigned
      ? await registerCustomer(app, 'u@example.com', 'secret123')
      : ''

    expect(await change(id, 'CANCELLED', cookie)).toMatchObject(refusal(code))
    expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
  })
})
