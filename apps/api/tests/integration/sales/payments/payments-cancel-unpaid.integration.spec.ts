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
import { OrderPaymentService } from '@/modules/sales/orders'
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId, findStock } from '@tests/support/utils/cart.utils'
import {
  startWhileLocked,
  waitForLockWaits,
} from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  FULL_PRICE,
  LOCK_ORDERS,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { COMPLETED, OVERDUE_AGE } from '@tests/support/utils/payments.constants'
import type {
  FakeSession,
  FakeStripe,
  PlacedOrder,
} from '@tests/support/utils/payments.types'
import {
  ageOrders,
  cancelOrder,
  endPages,
  fakeStripe,
  findOrderStatuses,
  findPayments,
  findPaymentState,
  findSubjects,
  forgetLetters,
  forgetSessions,
  makePaymentsOld,
  notify,
  openSession,
  orderStatuses,
  paymentStateOf,
  placeOnlineOrder,
  runPaymentsCheck,
  toPaidSession,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('online payment', () => {
  let app: INestApplication
  let database: DatabaseService
  let stripe: FakeStripe
  let admin: string
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()
    stripe = fakeStripe(app)

    await removeSalesData(app)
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

  function order(input: object = {}, cookie = ''): Promise<PlacedOrder> {
    return placeOnlineOrder(app, size, input, cookie)
  }

  async function findLetterTexts(): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ text: string }>(
      "select data->>'text' as text from pgboss.job where name = 'send-email'",
    )

    return rows.map((row) => row.text.replaceAll(/\s+/g, ' '))
  }

  async function abandon(placed: PlacedOrder): Promise<FakeSession> {
    const session = await openSession(app, stripe, placed)

    await ageOrders(app, '3 hours')
    await makePaymentsOld(app)
    await endPages(app)
    await forgetLetters(app)

    return session
  }

  describe('an order that was not paid in 2 hours', () => {
    test('is cancelled, its pair goes back and the buyer is told', async () => {
      const placed = await order()
      await ageOrders(app, OVERDUE_AGE)
      await forgetLetters(app)

      await runPaymentsCheck(app)

      expect(await findOrderStatuses(app)).toEqual(orderStatuses('CANCELLED'))
      expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: canceled` },
      ])
      expect(await findLetterTexts()).toEqual([
        expect.stringContaining(
          'We did not receive the payment within 2 hours.',
        ),
      ])
    })

    test('is cancelled after its abandoned page is expired', async () => {
      const session = await abandon(await order())

      await runPaymentsCheck(app)

      expect(session.status).toBe('expired')
      expect(await findOrderStatuses(app)).toEqual(orderStatuses('CANCELLED'))
    })

    test('waits while its page is good', async () => {
      const session = await openSession(app, stripe, await order())
      await ageOrders(app, OVERDUE_AGE)
      await makePaymentsOld(app)

      await runPaymentsCheck(app)

      expect(session.status).toBe('open')
      expect(await findOrderStatuses(app)).toEqual(orderStatuses('PROCESSING'))
      expect(await findStock(app, size)).toEqual([{ stock: STOCK - 1 }])
    })

    test('is not yet cancelled a minute before', async () => {
      await order()
      await ageOrders(app, '119 minutes')

      await runPaymentsCheck(app)

      expect(await findOrderStatuses(app)).toEqual(orderStatuses('PROCESSING'))
    })

    test('is paid, not cancelled, when the money was not told about', async () => {
      const placed = await order()
      const session = await abandon(placed)
      Object.assign(session, toPaidSession(session))

      await runPaymentsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
    })

    test('stays while Stripe does not answer about it', async () => {
      await abandon(await order())
      jest
        .spyOn(app.get(StripeService), 'retrieveSession')
        .mockRejectedValue(new StripeRequestError('down', undefined))

      await runPaymentsCheck(app)

      expect(await findOrderStatuses(app)).toEqual(orderStatuses('PROCESSING'))
      expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
    })

    test('is cancelled when Stripe no longer knows its page', async () => {
      await abandon(await order())
      forgetSessions(app)

      await runPaymentsCheck(app)

      expect(await findOrderStatuses(app)).toEqual(orderStatuses('CANCELLED'))
    })

    test('gets no reason in the letter when the staff cancels it', async () => {
      const placed = await order()
      await forgetLetters(app)

      await cancelOrder(app, admin, placed.id)

      const [letter] = await findLetterTexts()

      expect(letter).toContain(`Your order #${placed.number} is now canceled.`)
      expect(letter).not.toContain('We did not receive the payment')
    })

    test('does not stop the others when it can not be cancelled', async () => {
      await order()
      await order()
      await ageOrders(app, OVERDUE_AGE)
      jest
        .spyOn(app.get(OrderPaymentService), 'cancel')
        .mockRejectedValueOnce(new Error('the database is down'))

      await runPaymentsCheck(app)

      expect(await findOrderStatuses(app)).toEqual(
        expect.arrayContaining(orderStatuses('PROCESSING', 'CANCELLED')),
      )
    })

    test('is never cancelled when it is paid on receipt', async () => {
      await order({ paymentMethod: 'CASH' })
      await ageOrders(app, '3 days')

      await runPaymentsCheck(app)

      expect(await findOrderStatuses(app)).toEqual(orderStatuses('PROCESSING'))
    })

    test('keeps a page that was made while it was being cancelled', async () => {
      await order()
      await ageOrders(app, OVERDUE_AGE)

      await startWhileLocked(
        database,
        `${LOCK_ORDERS};
        insert into payments (order_id, amount, expires_at)
        select id, ${FULL_PRICE}, now() + interval '1 hour' from orders`,
        () => runPaymentsCheck(app),
      )

      expect(await findOrderStatuses(app)).toEqual(orderStatuses('PROCESSING'))
    })

    test('returns a payment that comes right after the cancellation', async () => {
      const placed = await order()
      const session = await abandon(placed)

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        () => runPaymentsCheck(app),
        async () => {
          await waitForLockWaits(database.db, 1)
          await notify(app, COMPLETED, toPaidSession(session))
        },
      )
      await waitForRefunds(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('CANCELLED', 'REFUNDED'),
      )
      expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
      expect(stripe.created).toMatchObject([{ amount: FULL_PRICE }])
    })

    test('keeps a payment that comes right before the cancellation', async () => {
      const placed = await order()
      const session = await abandon(placed)

      await startWhileLocked(
        database,
        LOCK_ORDERS,
        async () => {
          await notify(app, COMPLETED, toPaidSession(session))
        },
        async () => {
          await waitForLockWaits(database.db, 1)
          await runPaymentsCheck(app)
        },
      )

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
      expect(await findStock(app, size)).toEqual([{ stock: STOCK - 1 }])
      expect(stripe.created).toHaveLength(0)
    })
  })
})
