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
import { addToCart, findSizeId, refusal } from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startInTurnWhileLocked,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import { REFUND_ORDER } from '@tests/support/utils/payments.constants'
import { fakeStripe } from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const EMAIL = 'jane@example.com'

const ADMIN_EMAIL = 'admin@example.com'

const PASSWORD = 'secret123'

const DELETE_ACCOUNT = `mutation ($input: DeleteAccountInput!) {
  deleteAccount(input: $input)
}`

const CHANGE_PASSWORD = `mutation ($input: ChangePasswordInput!) {
  changePassword(input: $input)
}`

const INPUT = { currentPassword: PASSWORD }

const ORDER = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

const DELETED = { data: { deleteAccount: true } }

describe('deletion of an account', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let sizeId: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)
    sizeId = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from pgboss.job')
    await query(`delete from users where email <> '${ADMIN_EMAIL}'`)
    await query('update product_sizes set stock = 5')
    await query("update users set role = 'ADMIN'")

    buyer = await registerCustomer(app, EMAIL, PASSWORD)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  function query(text: string): Promise<unknown> {
    return database.db.$client.query(text)
  }

  function rows(text: string): Promise<unknown[]> {
    return selectRows(app, text)
  }

  function remove(as = buyer, input: object = INPUT): Promise<unknown> {
    return askAs(app, as, DELETE_ACCOUNT, { input })
  }

  function findBuyers(): Promise<unknown[]> {
    return rows(`select from users where email = '${EMAIL}'`)
  }

  function order(): Promise<string> {
    return placeOrder(app, sizeId, ORDER, buyer)
  }

  function findStock(): Promise<unknown[]> {
    return rows('select id, stock from product_sizes order by id')
  }

  function completeOrder(id: string, as = admin): Promise<unknown> {
    const input = { status: 'COMPLETED' }

    return askAs(app, as, CHANGE_ORDER_STATUS, { id, input })
  }

  test('keeps one of two administrators who delete themselves at once', async () => {
    const second = await registerCustomer(app, 'john@example.com', PASSWORD)

    await waitForAllJobs(database, 'send-email-confirmation')

    await query("update users set role = 'ADMIN'")
    await query(`update users set role = 'USER' where email = '${ADMIN_EMAIL}'`)

    const results = await startWhileUsersAreReadOnly(
      database,
      () => remove(second),
      () => remove(buyer),
    )

    const bodies = JSON.stringify(results)

    expect(bodies).toContain('"deleteAccount":true')
    expect(bodies).toContain('"code":"CONFLICT"')
    expect(await rows("select from users where role = 'ADMIN'")).toHaveLength(1)
  })

  describe('at the same time as another change', () => {
    beforeEach(async () => {
      await waitForAllJobs(database, 'send-email-confirmation')
    })

    test('keeps an account whose password changes at that moment', async () => {
      const input = { currentPassword: PASSWORD, password: 'another-secret' }

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => askAs(app, buyer, CHANGE_PASSWORD, { input }),
        () => remove(),
      )

      expect(results).toMatchObject([
        { value: { data: { changePassword: true } } },
        { value: refusal('VALIDATION_FAILED', { currentPassword: 'INVALID' }) },
      ])
      expect(await findBuyers()).toHaveLength(1)
    })

    test('lets an order that is being made finish', async () => {
      await addToCart(app, sizeId, 1, buyer)

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'select from product_sizes for update',
        () => sendOrder(app, ORDER, buyer),
        () => remove(),
      )

      expect(results).toMatchObject([
        {
          value: { body: { data: { createOrder: { status: 'PROCESSING' } } } },
        },
        { value: DELETED },
      ])
      expect(await rows('select user_id from orders')).toEqual([
        { user_id: null },
      ])
    })

    test('refuses an order that comes during the deletion', async () => {
      await addToCart(app, sizeId, 1, buyer)

      const stock = await findStock()

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => remove(),
        () => sendOrder(app, ORDER, buyer),
      )

      expect(results).toMatchObject([
        { value: DELETED },
        { value: { body: refusal('VALIDATION_FAILED', { cart: 'REQUIRED' }) } },
      ])
      expect(await rows('select from orders')).toEqual([])
      expect(await findStock()).toEqual(stock)
    })

    test('lets a refund of an own order finish', async () => {
      fakeStripe(app)

      const id = await order()

      await query(
        "update orders set payment_method = 'ONLINE', payment_status = 'PAID'",
      )
      await query(
        `insert into payments (order_id, status, amount, payment_intent_id,
           expires_at) values ('${id}', 'PAID', ${FULL_PRICE}, 'pi_test', now())`,
      )

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'select from orders for update',
        () => askAs(app, admin, REFUND_ORDER, { id }),
        () => remove(),
      )

      await waitForAllJobs(database, 'refund-payment')

      expect(results).toMatchObject([
        { value: { data: { refundOrder: { status: 'CANCELLED' } } } },
        { value: DELETED },
      ])
    })

    test('lets a status change of an own order finish', async () => {
      const id = await order()

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'select from orders for update',
        () => completeOrder(id),
        () => remove(),
      )

      expect(results).toMatchObject([
        { value: { data: { changeOrderStatus: { status: 'COMPLETED' } } } },
        { value: DELETED },
      ])
    })
  })
})
