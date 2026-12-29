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
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { forgetJournal, readEntries } from '@tests/support/utils/journal.utils'
import { STOCK } from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { COMPLETED } from '@tests/support/utils/payments.constants'
import type { FakeStripe } from '@tests/support/utils/payments.types'
import {
  cancelOrder,
  fakeStripe,
  notify,
  openSession,
  placeOnlineOrder,
  placePaidOrder,
  refundOrder,
  toPaidSession,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

function payment(before: string, after: string, author: object | null): object {
  return {
    action: 'ORDER_PAYMENT_CHANGED',
    author,
    changes: [{ field: 'PAYMENT_STATUS', detail: null, before, after }],
  }
}

const ADMIN = { role: 'ADMIN' }

describe('journal of refunds', () => {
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
    await forgetJournal(app)
    await database.db.$client.query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  test('records a refund, its cancellation and what Stripe answered', async () => {
    const placed = await placePaidOrder(app, stripe, size)

    await refundOrder(app, placed.id, admin)
    await waitForRefunds(app)

    expect(await readEntries(app, admin)).toMatchObject([
      payment('REFUNDING', 'REFUNDED', null),
      { action: 'ORDER_STATUS_CHANGED', author: ADMIN },
      payment('PAID', 'REFUNDING', ADMIN),
    ])
  })

  test('records a refund that failed as of the shop', async () => {
    const placed = await placePaidOrder(app, stripe, size)
    stripe.nextRefundStatus = 'failed'

    await refundOrder(app, placed.id, admin)
    await waitForRefunds(app)

    const [latest] = await readEntries(app, admin)

    expect(latest).toMatchObject(payment('REFUNDING', 'REFUND_FAILED', null))
  })

  test('records the return of money for a canceled order', async () => {
    const placed = await placeOnlineOrder(app, size)
    const session = await openSession(app, stripe, placed)
    await cancelOrder(app, admin, placed.id)
    await forgetJournal(app)

    await notify(app, COMPLETED, toPaidSession(session))
    await waitForRefunds(app)

    expect(await readEntries(app, admin)).toMatchObject([
      payment('REFUNDING', 'REFUNDED', null),
      payment('UNPAID', 'REFUNDING', null),
    ])
  })

  test('writes nothing for a payment of a buyer', async () => {
    await placePaidOrder(app, stripe, size)

    expect(await readEntries(app, admin)).toEqual([])
  })

  test('writes nothing for a refund asked again while it runs', async () => {
    const placed = await placePaidOrder(app, stripe, size)
    stripe.nextRefundStatus = 'pending'
    await refundOrder(app, placed.id, admin)
    await waitForRefunds(app)
    await forgetJournal(app)

    await refundOrder(app, placed.id, admin)
    await waitForRefunds(app)

    expect(await readEntries(app, admin)).toEqual([])
  })
})
