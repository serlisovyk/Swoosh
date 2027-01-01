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
import { refusal } from '@tests/support/utils/answers.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { insertRequest } from '@tests/support/utils/requests.utils'
import { NO_TOTALS } from '@tests/support/utils/statistics.constants'
import type { PlacedOrder } from '@tests/support/utils/statistics.types'
import {
  askStatistics,
  insertOrderedProduct,
  insertPlacedOrder,
} from '@tests/support/utils/statistics.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const NOW = '2026-05-10T12:00:00Z'

const REAL_TIMERS = [
  'nextTick',
  'setImmediate',
  'clearImmediate',
  'setInterval',
  'clearInterval',
  'setTimeout',
  'clearTimeout',
] as const

function day(date: string, totals: object = {}): object {
  return { date, ...NO_TOTALS, ...totals }
}

function answered(statistics: object): object {
  return { data: { statistics } }
}

describe('the statistics by days', () => {
  let app: INestApplication
  let database: DatabaseService
  let productId: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)
    productId = await insertOrderedProduct(app)
  })

  beforeEach(async () => {
    await database.db.$client.query(
      'delete from orders; delete from individual_orders; delete from contact_requests',
    )

    acceptEveryCall()
    jest.useFakeTimers({
      now: new Date(NOW),
      doNotFake: [...REAL_TIMERS],
    })
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
  })

  afterAll(() => app.close())

  function place(order: PlacedOrder): Promise<string> {
    return insertPlacedOrder(app, productId, order)
  }

  function sendRequest(createdAt: string, status?: string): Promise<string> {
    const table = 'individual_orders'

    return insertRequest(app, { table }, { name: 'Jane', status, createdAt })
  }

  function sendMessage(createdAt: string, status?: string): Promise<string> {
    const table = 'contact_requests'

    return insertRequest(app, { table }, { name: 'Jane', status, createdAt })
  }

  test('gives a zero for each day of an empty shop, the oldest first', async () => {
    expect(await askStatistics(app, 3)).toEqual(
      answered({
        days: [day('2026-05-08'), day('2026-05-09'), day('2026-05-10')],
        totals: NO_TOTALS,
        previousTotals: NO_TOTALS,
      }),
    )
  })

  test('counts the kept orders of a day with their delivery and promo code', async () => {
    const createdAt = '2026-05-09T10:00:00Z'

    await place({
      createdAt,
      price: 1000,
      quantity: 2,
      promoDiscount: 300,
      deliveryPrice: 500,
    })
    await place({ createdAt, price: 20_000, status: 'SENT' })
    await place({ createdAt, price: 40_000, status: 'COMPLETED' })
    await place({ createdAt, price: 100_000, paymentStatus: 'UNPAID' })
    await place({ createdAt, price: 200_000, paymentStatus: 'PAID' })
    await place({ createdAt, price: 400_000, paymentStatus: 'REFUND_FAILED' })
    await place({ createdAt, price: 7, status: 'CANCELLED' })
    await place({ createdAt, price: 7, paymentStatus: 'REFUNDING' })
    await place({ createdAt, price: 7, paymentStatus: 'REFUNDED' })

    const totals = { orderCount: 6, revenue: 762_200 }

    expect(await askStatistics(app, 2)).toEqual(
      answered({
        days: [day('2026-05-09', totals), day('2026-05-10')],
        totals: { ...NO_TOTALS, ...totals },
        previousTotals: NO_TOTALS,
      }),
    )
  })

  test.each([
    "status = 'CANCELLED'",
    "payment_status = 'REFUNDING'",
    "payment_status = 'REFUNDED'",
  ])('takes an order off its day after %s', async (change) => {
    const id = await place({ createdAt: '2026-05-08T10:00:00Z', price: 5000 })

    await database.db.$client.query(
      `update orders set ${change} where id = $1`,
      [id],
    )

    expect(await askStatistics(app, 3)).toMatchObject(
      answered({ totals: NO_TOTALS }),
    )
  })

  test('starts a day at midnight UTC', async () => {
    await place({ createdAt: '2026-05-08T23:59:59Z', price: 100 })
    await place({ createdAt: '2026-05-09T00:00:01Z', price: 200 })

    expect(await askStatistics(app, 3)).toMatchObject(
      answered({
        days: [
          day('2026-05-08', { orderCount: 1, revenue: 100 }),
          day('2026-05-09', { orderCount: 1, revenue: 200 }),
          day('2026-05-10'),
        ],
      }),
    )
  })

  test('sums as many days before, up to the same time of the last one', async () => {
    await place({ createdAt: '2026-05-06T23:59:59Z', price: 1 })
    await place({ createdAt: '2026-05-07T00:00:00Z', price: 10 })
    await place({ createdAt: '2026-05-08T11:59:59Z', price: 100 })
    await place({ createdAt: '2026-05-08T12:00:01Z', price: 1000 })
    await place({ createdAt: '2026-05-09T00:00:00Z', price: 10_000 })

    await sendRequest('2026-05-06T23:59:59Z')
    await sendRequest('2026-05-07T00:00:00Z')
    await sendMessage('2026-05-08T11:59:59Z')
    await sendMessage('2026-05-08T12:00:01Z')

    expect(await askStatistics(app, 2)).toMatchObject(
      answered({
        totals: { orderCount: 1, revenue: 10_000, requestCount: 0 },
        previousTotals: { orderCount: 2, revenue: 110, requestCount: 2 },
      }),
    )
  })

  test('counts requests and messages of each status but SPAM', async () => {
    const createdAt = '2026-05-10T08:00:00Z'

    await sendRequest(createdAt)
    await sendRequest(createdAt, 'ARCHIVED')
    await sendRequest(createdAt, 'SPAM')
    await sendMessage(createdAt, 'COMPLETED')
    await sendMessage(createdAt, 'SPAM')

    expect(await askStatistics(app, 1)).toMatchObject(
      answered({
        days: [day('2026-05-10', { requestCount: 3 })],
        totals: { requestCount: 3 },
      }),
    )
  })

  test('gives 366 days at most', async () => {
    const body = await askStatistics(app, 366)

    expect(body).toHaveProperty('data.statistics.days.length', 366)
    expect(body).toHaveProperty('data.statistics.days.0.date', '2025-05-10')
  })

  test.each([0, 367])('refuses %s days', async (days) => {
    expect(await askStatistics(app, days)).toMatchObject(
      refusal('VALIDATION_FAILED', { days: 'INVALID' }),
    )
  })
})
