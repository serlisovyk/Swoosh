import { randomUUID } from 'node:crypto'
import { type INestApplication } from '@nestjs/common'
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
  startWhileLocked,
} from '@tests/support/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  FULL_PRICE,
  PICKUP_ORDER,
  UNKNOWN_ORDER_ID,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import {
  PAY_ORDER,
  PAYMENT_STATUS_OF,
  REFUND_ORDER,
} from '@tests/support/utils/payments.constants'
import type {
  FakeSession,
  FakeStripe,
} from '@tests/support/utils/payments.types'
import {
  fakeStripe,
  notify,
  toPaidSession,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const STOCK = 5

function stateOf(status: string, paymentStatus: string): object {
  return { data: { orderByToken: { status, paymentStatus } } }
}

const COMPLETED = 'checkout.session.completed'

const LOCK_ORDERS = 'select from orders for update'

const ONLINE_ORDER = {
  ...PICKUP_ORDER,
  paymentMethod: 'ONLINE',
  expectedTotal: FULL_PRICE,
}

const CONFLICT = refusal('CONFLICT')

interface PaidOrder extends Placed {
  session: FakeSession
}

interface Placed {
  id: string
  number: number
  token: string
  requestId: string
}

describe('online payment', () => {
  let app: INestApplication
  let database: DatabaseService
  let stripe: FakeStripe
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
    stripe = fakeStripe(app)

    await query('delete from orders')
    await query('delete from carts')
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

  async function order(input: object = {}, cookie = ''): Promise<Placed> {
    const cart = await addToCart(app, size, 1, cookie)
    const requestId = randomUUID()

    await sendOrder(
      app,
      { ...ONLINE_ORDER, ...input, requestId },
      cookie || cart.cookie,
    )

    const { rows } = await database.db.$client.query<{
      id: string
      number: number
    }>('select id, number from orders where request_id = $1', [requestId])

    const [row] = rows

    if (!row) throw new Error('No order was made')

    return { ...row, requestId, token: await findToken(app, row.id) }
  }

  function pay(input: object, cookie = ''): Promise<unknown> {
    return askAs(app, cookie, PAY_ORDER, { input })
  }

  async function openSession(placed: Placed): Promise<FakeSession> {
    await pay({ token: placed.token })

    const session = stripe.sessions.at(-1)

    if (!session) throw new Error('No session was made')

    return session
  }

  function findState({ token }: Placed): Promise<unknown> {
    return askAs(app, '', PAYMENT_STATUS_OF, { input: { token } })
  }

  function findSubjects(): Promise<unknown[]> {
    return selectRows(
      app,
      `select data->>'subject' as subject from pgboss.job
      where name = 'send-email' order by subject`,
    )
  }

  async function forgetLetters(): Promise<void> {
    await query("delete from pgboss.job where name = 'send-email'")
  }

  function findStock(): Promise<unknown[]> {
    return selectRows(
      app,
      `select stock from product_sizes where id = '${size}'`,
    )
  }

  function refunded(): Promise<void> {
    return waitForAllJobs(database, 'refund-payment')
  }

  async function paidOrder(): Promise<PaidOrder> {
    const placed = await order()
    const session = await openSession(placed)

    await notify(app, COMPLETED, toPaidSession(session))
    await forgetLetters()

    return { ...placed, session }
  }

  function refund(id: string, cookie = admin): Promise<unknown> {
    return askAs(app, cookie, REFUND_ORDER, { id })
  }

  describe('refundOrder', () => {
    test('returns the money and cancels a processed order', async () => {
      const placed = await paidOrder()

      expect(await refund(placed.id)).toEqual({
        data: {
          refundOrder: {
            status: 'CANCELLED',
            paymentStatus: 'REFUNDING',
            statusChangedBy: { email: 'admin@example.com' },
          },
        },
      })

      await refunded()

      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE }])
      expect(await findStock()).toEqual([{ stock: STOCK }])
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: canceled` },
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('keeps the status and the pairs of a completed order', async () => {
      const placed = await paidOrder()
      await query("update orders set status = 'COMPLETED'")

      await refund(placed.id)
      await refunded()

      expect(await findState(placed)).toEqual(stateOf('COMPLETED', 'REFUNDED'))
      expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
    })

    test.each(['UNPAID', 'REFUNDED'])(
      'refuses an order that is %s',
      async (status) => {
        const placed = await paidOrder()
        await query(`update orders set payment_status = '${status}'`)

        expect(await refund(placed.id)).toMatchObject(CONFLICT)
        expect(await findState(placed)).toEqual(stateOf('PROCESSING', status))
      },
    )

    test('knows no unknown order', async () => {
      expect(await refund(UNKNOWN_ORDER_ID)).toMatchObject(refusal('NOT_FOUND'))
    })

    test.each([
      ['a guest', null, 'UNAUTHORIZED'],
      ['a manager', 'MANAGER', 'FORBIDDEN'],
      ['a customer', 'USER', 'FORBIDDEN'],
    ])('refuses %s', async (_name, role, code) => {
      const placed = await paidOrder()
      let cookie = ''

      if (role) {
        cookie = await registerCustomer(app, 'u@example.com', 'secret123')
        await query(
          `update users set role = '${role}' where email = 'u@example.com'`,
        )
      }

      expect(await refund(placed.id, cookie)).toMatchObject(refusal(code))
      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
    })

    test('cancels once and returns once for two calls at once', async () => {
      const placed = await paidOrder()

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => refund(placed.id),
        () => refund(placed.id),
      )
      await refunded()

      expect(stripe.created).toHaveLength(1)
      expect(await findStock()).toEqual([{ stock: STOCK }])
      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
    })

    test('waits for a pending refund and returns nothing twice', async () => {
      const placed = await paidOrder()
      stripe.nextRefundStatus = 'pending'
      await refund(placed.id)
      await refunded()

      await refund(placed.id)
      await refunded()

      expect(stripe.created).toHaveLength(1)
      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDING'))
    })

    test('tries again after a failed refund', async () => {
      const placed = await paidOrder()
      stripe.nextRefundStatus = 'failed'
      await refund(placed.id)
      await refunded()

      expect(await findState(placed)).toEqual(
        stateOf('CANCELLED', 'REFUND_FAILED'),
      )
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: canceled` },
      ])

      stripe.nextRefundStatus = 'succeeded'
      await refund(placed.id)
      await refunded()

      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
    })
  })
})
