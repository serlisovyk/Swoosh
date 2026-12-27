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
import {
  ADMIN_EMAIL,
  DELETED,
  EMAIL,
  INPUT,
  ORDER,
  PASSWORD,
} from '@tests/support/utils/account-deletion.constants'
import {
  emptyShopOfBuyers,
  findBuyers,
  findStock,
} from '@tests/support/utils/account-deletion.utils'
import {
  CHANGE_PASSWORD,
  DELETE_ACCOUNT,
} from '@tests/support/utils/account.constants'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import {
  startInTurnWhileLocked,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'
import {
  CONFIRM,
  CONFIRMED,
} from '@tests/support/utils/email-confirmation.constants'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import {
  BAD_TOKEN,
  RESET,
  RESET_DONE,
  TOKEN,
} from '@tests/support/utils/password-reset.constants'
import { REFUND_ORDER } from '@tests/support/utils/payments.constants'
import { fakeStripe } from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'
import { insertToken } from '@tests/support/utils/tokens.utils'

describe('deletion of an account', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let sizeId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)
    sizeId = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await emptyShopOfBuyers(app)

    buyer = await registerCustomer(app, EMAIL, PASSWORD)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function query(text: string): Promise<unknown> {
    return database.db.$client.query(text)
  }

  function rows(text: string): Promise<unknown[]> {
    return selectRows(app, text)
  }

  function remove(as = buyer, input: object = INPUT): Promise<unknown> {
    return askAs(app, as, DELETE_ACCOUNT, { input })
  }

  async function keepToken(purpose: string): Promise<void> {
    const token = { email: EMAIL, purpose, token: TOKEN, lifetime: '1 hour' }

    await query('delete from one_time_tokens')
    await insertToken(database, token)
  }

  function order(): Promise<string> {
    return placeOrder(app, sizeId, ORDER, buyer)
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
    beforeEach(() => waitForAllJobs(database, 'send-email-confirmation'))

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
      expect(await findBuyers(app)).toHaveLength(1)
    })

    test('keeps an account whose password is reset at that moment', async () => {
      const input = { token: TOKEN, password: 'another-secret' }

      await keepToken('PASSWORD_RESET')

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => sendQuery(app, RESET, { input }),
        () => remove(),
      )

      expect(results).toMatchObject([
        { value: RESET_DONE },
        { value: refusal('VALIDATION_FAILED', { currentPassword: 'INVALID' }) },
      ])
      expect(await findBuyers(app)).toHaveLength(1)
    })

    test('resets no password of an account that is being deleted', async () => {
      const input = { token: TOKEN, password: 'another-secret' }

      await keepToken('PASSWORD_RESET')

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => remove(),
        () => sendQuery(app, RESET, { input }),
      )

      expect(results).toMatchObject([{ value: DELETED }, { value: BAD_TOKEN }])
    })

    test('lets a confirmation of the email finish', async () => {
      const input = { token: TOKEN }

      await keepToken('EMAIL_CONFIRMATION')

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => askAs(app, buyer, CONFIRM, { input }),
        () => remove(),
      )

      expect(results).toMatchObject([{ value: CONFIRMED }, { value: DELETED }])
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

      const stock = await findStock(app)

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
      expect(await findStock(app)).toEqual(stock)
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
