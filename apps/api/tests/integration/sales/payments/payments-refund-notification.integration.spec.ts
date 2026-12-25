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
import { askAs } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { FULL_PRICE, PICKUP_ORDER } from '@tests/support/utils/orders.constants'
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
  FakeRefund,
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

const ONLINE_ORDER = {
  ...PICKUP_ORDER,
  paymentMethod: 'ONLINE',
  expectedTotal: FULL_PRICE,
}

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

  function madeByStripe(
    { payment_intent }: FakeSession,
    amount: number,
    status: string,
  ): FakeRefund {
    const made = { amount, status, payment_intent }
    const before = stripe.refunds.get(payment_intent) ?? []

    stripe.refunds.set(payment_intent, [...before, made])

    return made
  }

  describe('a notification of a refund', () => {
    test('shows a refund of the dashboard and does not cancel', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, FULL_PRICE, 'succeeded')

      expect(await notify(app, 'refund.created', made)).toBe(200)

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'REFUNDED'))
      expect(await notify(app, 'refund.updated', made)).toBe(200)
      expect(await findSubjects()).toEqual([
        { subject: `Order #${placed.number}: money returned` },
      ])
    })

    test('keeps a partly refunded order paid and returns the rest', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, 1000, 'succeeded')

      await notify(app, 'refund.created', made)

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))

      await refund(placed.id)
      await refunded()

      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE - 1000 }])
      expect(await findState(placed)).toEqual(stateOf('CANCELLED', 'REFUNDED'))
    })

    test('shows a refund that fails after it succeeded', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, FULL_PRICE, 'succeeded')
      await notify(app, 'refund.created', made)

      made.status = 'failed'
      await notify(app, 'refund.failed', made)

      expect(await findState(placed)).toEqual(
        stateOf('PROCESSING', 'REFUND_FAILED'),
      )
    })

    test('reads the refunds of Stripe, whatever the event says', async () => {
      const placed = await paidOrder()
      const made = madeByStripe(placed.session, FULL_PRICE, 'succeeded')

      await notify(app, 'refund.created', { ...made, status: 'pending' })

      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'REFUNDED'))
    })

    test('ignores a refund of a payment that is not ours', async () => {
      const placed = await paidOrder()

      const status = await notify(app, 'refund.created', {
        payment_intent: 'pi_other',
      })

      expect(status).toBe(200)
      expect(await findState(placed)).toEqual(stateOf('PROCESSING', 'PAID'))
    })
  })
})
