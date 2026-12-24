import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { Stripe } from 'stripe'
import { StripeService } from '@/modules/sales/payments'
import { WEBHOOK_PATH, WEBHOOK_SECRET } from './payments.constants'
import type {
  FakeRefund,
  FakeSession,
  FakeStripe,
  NotificationChanges,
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
