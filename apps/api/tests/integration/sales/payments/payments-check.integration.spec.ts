import { type INestApplication, Logger } from '@nestjs/common'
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
import { StripeRequestError, StripeService } from '@/modules/sales/payments'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { STOCK } from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { OVERDUE_AGE } from '@tests/support/utils/payments.constants'
import type {
  FakeStripe,
  PlacedOrder,
} from '@tests/support/utils/payments.types'
import {
  ageOrders,
  endPages,
  fakeStripe,
  findOrderStatuses,
  findPayments,
  findPaymentState,
  findSubjects,
  forgetLetters,
  forgetSessions,
  makePaymentsOld,
  openSession,
  orderStatuses,
  paymentStateOf,
  payOrder,
  placeOnlineOrder,
  runPaymentsCheck,
  toPaidSession,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

describe('online payment', () => {
  let app: INestApplication
  let database: DatabaseService
  let stripe: FakeStripe
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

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

  describe('the check of payments', () => {
    test('runs every 5 minutes', async () => {
      expect(
        await selectRows(
          app,
          "select cron from pgboss.schedule where name = 'check-payments'",
        ),
      ).toEqual([{ cron: '*/5 * * * *' }])
    })

    test('marks an order paid when no notification came', async () => {
      const placed = await order()
      const session = await openSession(app, stripe, placed)
      Object.assign(session, toPaidSession(session))
      await makePaymentsOld(app)
      await forgetLetters(app)

      await runPaymentsCheck(app)

      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
      expect(await findPayments(app)).toEqual([{ status: 'PAID' }])
      expect(await findSubjects(app)).toEqual([
        { subject: `Order #${placed.number}: payment received` },
      ])
    })

    test('does not ask about a page opened just now', async () => {
      await openSession(app, stripe, await order())
      const retrieve = jest.spyOn(app.get(StripeService), 'retrieveSession')

      await runPaymentsCheck(app)

      expect(retrieve).not.toHaveBeenCalled()
    })

    test('only reads a page that is still good', async () => {
      const session = await openSession(app, stripe, await order())
      await makePaymentsOld(app)

      await runPaymentsCheck(app)

      expect(session.status).toBe('open')
      expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
    })

    test('closes an attempt that Stripe no longer holds open', async () => {
      const session = await openSession(app, stripe, await order())
      session.status = 'expired'
      await makePaymentsOld(app)

      await runPaymentsCheck(app)

      expect(await findPayments(app)).toEqual([{ status: 'EXPIRED' }])
    })

    test('expires a page whose hour is over', async () => {
      const session = await openSession(app, stripe, await order())
      await makePaymentsOld(app)
      await endPages(app)

      await runPaymentsCheck(app)

      expect(session.status).toBe('expired')
      expect(await findPayments(app)).toEqual([{ status: 'EXPIRED' }])
    })

    test('closes an attempt whose page Stripe no longer knows', async () => {
      const placed = await order()
      await openSession(app, stripe, placed)
      await makePaymentsOld(app)
      await endPages(app)
      forgetSessions(app)
      const warn = jest.spyOn(Logger.prototype, 'warn')

      await runPaymentsCheck(app)

      expect(await findPayments(app)).toEqual([{ status: 'EXPIRED' }])
      expect(warn).toHaveBeenCalledWith(
        'Stripe no longer knows the page of a payment',
        { orderId: placed.id },
      )
    })

    test('keeps an unknown page while its hour lasts', async () => {
      await openSession(app, stripe, await order())
      await makePaymentsOld(app)
      forgetSessions(app)

      await runPaymentsCheck(app)

      expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
    })

    test('closes an attempt that never got a page', async () => {
      const { token } = await order()
      jest
        .spyOn(app.get(StripeService), 'createSession')
        .mockRejectedValueOnce(
          new StripeRequestError('in use', 'idempotency_key_in_use'),
        )
      await payOrder(app, { token })
      await makePaymentsOld(app)
      await endPages(app)

      await runPaymentsCheck(app)

      expect(await findPayments(app)).toEqual([{ status: 'EXPIRED' }])
    })

    test('goes on when Stripe does not answer for one order', async () => {
      const first = await order()
      const second = await order()
      const lost = await openSession(app, stripe, first)
      const paid = await openSession(app, stripe, second)
      Object.assign(paid, toPaidSession(paid))
      await makePaymentsOld(app)
      jest
        .spyOn(app.get(StripeService), 'retrieveSession')
        .mockImplementation(async (id) => {
          if (id === lost.id) throw new StripeRequestError('down', undefined)

          return paid
        })

      await runPaymentsCheck(app)

      expect(await findPaymentState(app, first)).toEqual(
        paymentStateOf('PROCESSING', 'UNPAID'),
      )
      expect(await findPaymentState(app, second)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
    })

    test('does nothing without the keys of Stripe', async () => {
      await openSession(app, stripe, await order())
      await order()
      await ageOrders(app, OVERDUE_AGE)
      await makePaymentsOld(app)
      jest
        .spyOn(app.get(StripeService), 'isSetUp', 'get')
        .mockReturnValue(false)
      const retrieve = jest.spyOn(app.get(StripeService), 'retrieveSession')

      await runPaymentsCheck(app)

      expect(retrieve).not.toHaveBeenCalled()
      expect(await findPayments(app)).toEqual([{ status: 'OPEN' }])
      expect(await findOrderStatuses(app)).toEqual(
        orderStatuses('PROCESSING', 'PROCESSING'),
      )
    })
  })
})
