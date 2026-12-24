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
  ADMIN_ORDER,
  ADMIN_ORDERS,
  PICKUP_ORDER,
  REDUCED_PRICE,
  UNKNOWN_ORDER_ID,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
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

describe('the orders of the admin panel', () => {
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

    size = await findSizeId(app, 'White', 42.5)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from pgboss.job')
    await query("delete from users where email <> 'admin@example.com'")
    await query('update product_sizes set stock = 50')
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

  function order(changes: object = {}): Promise<string> {
    const input = {
      ...PICKUP_ORDER,
      expectedTotal: REDUCED_PRICE,
      ...changes,
    }

    return placeOrder(app, size, input)
  }

  async function signUp(role: string): Promise<string> {
    const email = 'staff@example.com'

    const cookie = await registerCustomer(app, email, 'secret123')

    await query(`update users set role = '${role}' where email = '${email}'`)

    return cookie
  }

  function ask(input: object = {}, cookie = admin): Promise<unknown> {
    const variables = { input: { ...PAGE, ...input } }

    return askAs(app, cookie, ADMIN_ORDERS, variables)
  }

  async function findNumber(id: string): Promise<string> {
    const { rows } = await database.db.$client.query<{ number: number }>(
      'select number from orders where id = $1',
      [id],
    )

    return String(rows[0]?.number)
  }

  test('lists all orders, the newest first', async () => {
    const first = await order()
    const second = await order({ email: 'other@example.com' })

    expect(await ask()).toMatchObject(listed(second, first))
  })

  test('filters by status', async () => {
    const processing = await order()
    const cancelled = await order()

    await query(
      `update orders set status = 'CANCELLED' where id = '${cancelled}'`,
    )

    expect(await ask({ status: 'PROCESSING' })).toMatchObject(
      listed(processing),
    )
    expect(await ask({ status: 'CANCELLED' })).toMatchObject(listed(cancelled))
    expect(await ask({ status: 'COMPLETED' })).toMatchObject(listed())
  })

  test('gives one page of the filtered orders', async () => {
    const first = await order()
    await order()
    const cancelled = await order()
    await query(
      `update orders set status = 'CANCELLED' where id = '${cancelled}'`,
    )

    const body = await ask({ status: 'PROCESSING', page: 2, pageSize: 1 })

    expect(body).toMatchObject({
      data: { adminOrders: { total: 2, items: [{ id: first }] } },
    })
  })

  test.each([
    ['a part of the email', 'ZOE@exam'],
    ['a part of the phone', '7700'],
    ['the full name', 'zoë öberg'],
  ])('finds an order by %s', async (_name, search) => {
    await order()
    const wanted = await order({
      firstName: 'Zoë',
      lastName: 'Öberg',
      email: 'zoe@example.com',
      phone: '12027700123',
    })

    expect(await ask({ search })).toMatchObject(listed(wanted))
  })

  test('finds an order by its exact number', async () => {
    const wanted = await order()
    await order()

    const search = await findNumber(wanted)

    expect(await ask({ search })).toMatchObject(listed(wanted))
  })

  test.each(['%', '_', '99999999999999999999', 'nobody'])(
    'finds nothing by %s',
    async (search) => {
      await order()

      expect(await ask({ search })).toMatchObject(listed())
    },
  )

  test('applies the search and the status together', async () => {
    await order()

    const body = await ask({ search: 'jane', status: 'COMPLETED' })

    expect(body).toMatchObject(listed())
  })

  test('shows one order with no change of status yet', async () => {
    const id = await order()

    const body = await askAs(app, admin, ADMIN_ORDER, { id })

    expect(body).toMatchObject({
      data: {
        adminOrder: { id, statusChangedAt: null, statusChangedBy: null },
      },
    })
  })

  test('answers an unknown order with NOT_FOUND', async () => {
    const id = UNKNOWN_ORDER_ID

    const body = await askAs(app, admin, ADMIN_ORDER, { id })

    expect(body).toMatchObject(refusal('NOT_FOUND'))
  })

  test('lets a manager in', async () => {
    const id = await order()
    const manager = await signUp('MANAGER')

    expect(await ask({}, manager)).toMatchObject(listed(id))
  })

  test.each([
    ['a guest', '', 'UNAUTHORIZED'],
    ['a customer', 'USER', 'FORBIDDEN'],
  ])('refuses %s', async (_name, role, code) => {
    const cookie = role && (await signUp(role))

    expect(await ask({}, cookie)).toMatchObject(refusal(code))
    expect(
      await askAs(app, cookie, ADMIN_ORDER, { id: UNKNOWN_ORDER_ID }),
    ).toMatchObject(refusal(code))
  })
})
