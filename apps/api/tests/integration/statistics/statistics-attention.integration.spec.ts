import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { askAs } from '@tests/support/utils/account.utils'
import { sendQuery } from '@tests/support/utils/app.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { registerAdmin } from '@tests/support/utils/products.utils'
import { insertReviews } from '@tests/support/utils/ratings.utils'
import { insertRequest } from '@tests/support/utils/requests.utils'
import {
  insertOrderedProduct,
  insertPlacedOrder,
  insertStockedProduct,
} from '@tests/support/utils/statistics.utils'

const ATTENTION = `query {
  attention {
    processingOrderCount
    failedRefundCount
    pendingReviewCount
    newIndividualOrderCount
    newContactRequestCount
    lowStockProductCount
    soldOutProductCount
  }
}`

const LISTS = `query {
  processingOrderCount: adminOrders(input: { status: PROCESSING }) { total }
  failedRefundCount: adminOrders(input: { paymentStatus: REFUND_FAILED }) {
    total
  }
  pendingReviewCount: adminReviews(input: { status: PENDING }) { total }
  newIndividualOrderCount: individualOrders(input: { status: NEW }) { total }
  newContactRequestCount: contactRequests(input: { status: NEW }) { total }
  lowStockProductCount: adminProducts(
    input: { isWithdrawn: false, stock: LOW }
  ) { total }
  soldOutProductCount: adminProducts(
    input: { isWithdrawn: false, stock: SOLD_OUT }
  ) { total }
}`

const EXPECTED = {
  processingOrderCount: 2,
  failedRefundCount: 1,
  pendingReviewCount: 3,
  newIndividualOrderCount: 2,
  newContactRequestCount: 1,
  lowStockProductCount: 2,
  soldOutProductCount: 1,
}

function toTotals(counts: Record<string, number>): object {
  const entries = Object.entries(counts)

  return Object.fromEntries(entries.map(([name, total]) => [name, { total }]))
}

describe('what waits for the staff', () => {
  let app: INestApplication
  let cookie: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    cookie = await registerAdmin(app)

    jest.restoreAllMocks()
  })

  afterAll(() => app.close())

  test('is nothing in an empty shop', async () => {
    const zeros = Object.keys(EXPECTED).map((name) => [name, 0] as const)

    expect(await sendQuery(app, ATTENTION)).toEqual({
      data: { attention: Object.fromEntries(zeros) },
    })
  })

  describe('in a shop with work', () => {
    beforeAll(async () => {
      const productId = await insertOrderedProduct(app)
      const createdAt = new Date().toISOString()
      const order = { createdAt, price: 100 }

      await app
        .get(DatabaseService)
        .db.$client.query(
          'update products set is_withdrawn = true where id = $1',
          [productId],
        )

      await insertPlacedOrder(app, productId, order)
      await insertPlacedOrder(app, productId, {
        ...order,
        status: 'CANCELLED',
        paymentStatus: 'REFUND_FAILED',
      })
      await insertPlacedOrder(app, productId, {
        ...order,
        paymentStatus: 'PAID',
      })
      await insertPlacedOrder(app, productId, { ...order, status: 'SENT' })

      await insertReviews(app, productId, [5, 4, 3], 'PENDING')
      await insertReviews(app, productId, [5])

      await insertRequest(app, { table: 'individual_orders' }, { name: 'Jane' })
      await insertRequest(app, { table: 'individual_orders' }, { name: 'Jane' })
      await insertRequest(
        app,
        { table: 'individual_orders' },
        { name: 'Jane', status: 'IN_PROGRESS' },
      )
      await insertRequest(app, { table: 'contact_requests' }, { name: 'Jane' })
      await insertRequest(
        app,
        { table: 'contact_requests' },
        { name: 'Jane', status: 'SPAM' },
      )

      await insertStockedProduct(app, 'low', [4, 6])
      await insertStockedProduct(app, 'last-pair', [1, 0])
      await insertStockedProduct(app, 'plenty', [11])
      await insertStockedProduct(app, 'sold-out', [0])
      await insertStockedProduct(app, 'withdrawn-low', [2], 'withdrawn')
      await insertStockedProduct(app, 'withdrawn-out', [0], 'withdrawn')
      await insertStockedProduct(app, 'draft', [0], 'draft')
    })

    test('counts each kind of work', async () => {
      expect(await sendQuery(app, ATTENTION)).toEqual({
        data: { attention: EXPECTED },
      })
    })

    test('gives each number as the total of its list', async () => {
      expect(await askAs(app, cookie, LISTS)).toEqual({
        data: toTotals(EXPECTED),
      })
    })
  })
})
