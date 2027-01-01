import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { Stripe } from 'stripe'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { askAs } from './account.utils'
import { addToCart } from './cart.utils'
import { waitForAllJobs } from './jobs.utils'
import { findToken, selectRows, sendOrder } from './orders.utils'
import { CHANGE_ORDER_STATUS } from './orders.constants'
import {
  COMPLETED,
  ONLINE_ORDER,
  PAY_ORDER,
  PAYMENT_STATUS_OF,
  REFUND_ORDER,
  WEBHOOK_PATH,
  WEBHOOK_SECRET,
} from './payments.constants'
import type {
  FakeRefund,
  FakeSession,
  FakeStripe,
  NotificationChanges,
  PaidOrder,
  PlacedOrder,
} from './payments.types'

export function fakeStripe(app: INestApplication): FakeStripe {
  const service = app.get(StripeService)
  const sessionByKey = new Map<string, FakeSession>()
  const amounts = new Map<string, number>()

  const fake: FakeStripe = {
    requests: [],
    sessions: [],
    refunds: new Map(),
    created: [],
    nextRefundStatus: 'succeeded',
  }

  function find(id: string): FakeSession {
    const session = fake.sessions.find((candidate) => candidate.id === id)

    if (!session) throw new Error(`No session ${id}`)

    return session
  }

  jest
    .spyOn(service, 'createSession')
    .mockImplementation(async (request, key) => {
      const repeated = sessionByKey.get(key)

      if (repeated) return repeated

      const number = fake.sessions.length + 1
      const amount = request.line_items?.[0]?.price_data?.unit_amount ?? 0

      const session: FakeSession = {
        id: `cs_test_${key}`,
        url: `https://checkout.stripe.test/${number}`,
        status: 'open',
        payment_status: 'unpaid',
        payment_intent: `pi_${key}`,
        amount_total: amount,
        currency: 'usd',
      }

      amounts.set(session.payment_intent, amount)
      sessionByKey.set(key, session)
      fake.requests.push(request)
      fake.sessions.push(session)

      return session
    })

  jest
    .spyOn(service, 'retrieveSession')
    .mockImplementation(async (id) => find(id))

  jest.spyOn(service, 'expireSession').mockImplementation(async (id) => {
    find(id).status = 'expired'
  })

  jest
    .spyOn(service, 'listRefunds')
    .mockImplementation(async (intent) => fake.refunds.get(intent) ?? [])

  jest.spyOn(service, 'createRefund').mockImplementation(async (intent) => {
    const made = fake.refunds.get(intent) ?? []

    const returned = made
      .filter(({ status }) => status === 'succeeded' || status === 'pending')
      .reduce((sum, { amount }) => sum + amount, 0)

    const refund: FakeRefund = {
      amount: (amounts.get(intent) ?? 0) - returned,
      status: fake.nextRefundStatus,
      payment_intent: intent,
    }

    fake.refunds.set(intent, [...made, refund])
    fake.created.push(refund)

    return refund
  })

  return fake
}

export async function notify(
  app: INestApplication,
  type: string,
  object: object,
  { secret = WEBHOOK_SECRET, timestamp, signature }: NotificationChanges = {},
): Promise<number> {
  const payload = JSON.stringify({ id: 'evt_test', type, data: { object } })

  const header =
    signature ??
    Stripe.webhooks.generateTestHeaderString({ payload, secret, timestamp })

  const response = await fetch(`${await app.getUrl()}${WEBHOOK_PATH}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'stripe-signature': header,
    },
    body: payload,
  })

  return response.status
}

export function toPaidSession(session: FakeSession): FakeSession {
  return { ...session, status: 'complete', payment_status: 'paid' }
}

async function runQuery(app: INestApplication, query: string): Promise<void> {
  await app.get(DatabaseService).db.$client.query(query)
}

export async function placeOnlineOrder(
  app: INestApplication,
  sizeId: string,
  input: object = {},
  cookie = '',
): Promise<PlacedOrder> {
  const cart = await addToCart(app, sizeId, 1, cookie)
  const requestId = randomUUID()

  await sendOrder(
    app,
    { ...ONLINE_ORDER, ...input, requestId },
    cookie || cart.cookie,
  )

  const { rows } = await app.get(DatabaseService).db.$client.query<{
    id: string
    number: number
  }>('select id, number from orders where request_id = $1', [requestId])

  const [row] = rows

  if (!row) throw new Error('No order was made')

  const token = await findToken(app, row.id)

  return { ...row, requestId, token }
}

export function payOrder(
  app: INestApplication,
  input: object,
  cookie = '',
): Promise<unknown> {
  return askAs(app, cookie, PAY_ORDER, { input })
}

export async function openSession(
  app: INestApplication,
  stripe: FakeStripe,
  placed: PlacedOrder,
): Promise<FakeSession> {
  await payOrder(app, { token: placed.token })

  const session = stripe.sessions.at(-1)

  if (!session) throw new Error('No session was made')

  return session
}

export async function placePaidOrder(
  app: INestApplication,
  stripe: FakeStripe,
  sizeId: string,
): Promise<PaidOrder> {
  const placed = await placeOnlineOrder(app, sizeId)
  const session = await openSession(app, stripe, placed)

  await notify(app, COMPLETED, toPaidSession(session))
  await forgetLetters(app)

  return { ...placed, session }
}

export function refundOrder(
  app: INestApplication,
  id: string,
  cookie: string,
): Promise<unknown> {
  return askAs(app, cookie, REFUND_ORDER, { id })
}

export function cancelOrder(
  app: INestApplication,
  admin: string,
  id: string,
): Promise<unknown> {
  const variables = { id, input: { status: 'CANCELLED' } }

  return askAs(app, admin, CHANGE_ORDER_STATUS, variables)
}

export function madeByStripe(
  stripe: FakeStripe,
  { payment_intent }: FakeSession,
  amount: number,
  status: string,
): FakeRefund {
  const made = { amount, status, payment_intent }
  const before = stripe.refunds.get(payment_intent) ?? []

  stripe.refunds.set(payment_intent, [...before, made])

  return made
}

export function paymentStateOf(status: string, paymentStatus: string): object {
  return { data: { orderByToken: { status, paymentStatus } } }
}

export function findPaymentState(
  app: INestApplication,
  { token }: PlacedOrder,
): Promise<unknown> {
  return askAs(app, '', PAYMENT_STATUS_OF, { input: { token } })
}

export function findPayments(app: INestApplication): Promise<unknown[]> {
  return selectRows(app, 'select status from payments order by created_at')
}

export function orderStatuses(...names: string[]): object[] {
  return names.map((status) => ({ status, status_changed_by: null }))
}

export function findOrderStatuses(app: INestApplication): Promise<unknown[]> {
  return selectRows(
    app,
    'select status, status_changed_by from orders order by number',
  )
}

export function findSubjects(app: INestApplication): Promise<unknown[]> {
  return selectRows(
    app,
    `select data->>'subject' as subject from pgboss.job
      where name = 'send-email' order by subject`,
  )
}

export function forgetLetters(app: INestApplication): Promise<void> {
  return runQuery(app, "delete from pgboss.job where name = 'send-email'")
}

export function ageOrders(
  app: INestApplication,
  interval: string,
): Promise<void> {
  return runQuery(
    app,
    `update orders set created_at = now() - interval '${interval}'`,
  )
}

export function makePaymentsOld(app: INestApplication): Promise<void> {
  return runQuery(
    app,
    "update payments set created_at = now() - interval '10 min'",
  )
}

export function endPages(app: INestApplication): Promise<void> {
  return runQuery(
    app,
    "update payments set expires_at = now() - interval '1 min'",
  )
}

export function ageRefunds(app: INestApplication): Promise<void> {
  return runQuery(
    app,
    "update orders set payment_status_checked_at = now() - interval '10 min'",
  )
}

export function forgetSessions(app: INestApplication): void {
  jest
    .spyOn(app.get(StripeService), 'retrieveSession')
    .mockRejectedValue(new StripeRequestError('unknown', 'resource_missing'))
}

export function waitForRefunds(app: INestApplication): Promise<void> {
  return waitForAllJobs(app.get(DatabaseService), 'refund-payment')
}

export async function runPaymentsCheck(app: INestApplication): Promise<void> {
  await app.get(JobsService).add('check-payments', {})

  await waitForAllJobs(app.get(DatabaseService), 'check-payments')
}

export async function runRefundsCheck(app: INestApplication): Promise<void> {
  await app.get(JobsService).add('check-refunds', {})

  await waitForAllJobs(app.get(DatabaseService), 'check-refunds')
}
