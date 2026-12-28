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
import { CANCELLATION_REASON_MAX_LENGTH } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_ORDER_CANCELLATION,
  CANCELLATION_REASON,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { REFUND_ORDER_WITH_INPUT } from '@tests/support/utils/payments.constants'
import type {
  FakeStripe,
  PlacedOrder,
} from '@tests/support/utils/payments.types'
import {
  fakeStripe,
  findPaymentState,
  findSubjects,
  paymentStateOf,
  placePaidOrder,
  waitForRefunds,
} from '@tests/support/utils/payments.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

function cancellation(status: string, reason: string | null): object {
  return { data: { adminOrder: { status, cancellationReason: reason } } }
}

describe('the reason of a cancellation by a refund', () => {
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

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  function refund({ id }: PlacedOrder, input?: object | null) {
    return askAs(app, admin, REFUND_ORDER_WITH_INPUT, { id, input })
  }

  function find({ id }: PlacedOrder): Promise<unknown> {
    return askAs(app, admin, ADMIN_ORDER_CANCELLATION, { id })
  }

  function findCanceledLetters(): Promise<unknown[]> {
    return selectRows(
      app,
      `select data->>'text' as text from pgboss.job
       where name = 'send-email' and data->>'subject' like '%canceled'`,
    )
  }

  test('is kept by the order it cancels', async () => {
    const placed = await placePaidOrder(app, stripe, size)

    await refund(placed, { reason: `  ${CANCELLATION_REASON}  ` })

    expect(await findCanceledLetters()).toEqual([
      { text: expect.stringContaining(`Reason: ${CANCELLATION_REASON}`) },
    ])

    await waitForRefunds(app)

    expect(await find(placed)).toEqual(
      cancellation('CANCELLED', CANCELLATION_REASON),
    )
    expect(await findPaymentState(app, placed)).toEqual(
      paymentStateOf('CANCELLED', 'REFUNDED'),
    )
  })

  test('is kept by a sent order that it cancels', async () => {
    const placed = await placePaidOrder(app, stripe, size)
    await query("update orders set status = 'SENT'")

    await refund(placed, { reason: CANCELLATION_REASON })

    expect(await find(placed)).toEqual(
      cancellation('CANCELLED', CANCELLATION_REASON),
    )
  })

  test.each([
    ['null', null],
    ['empty', {}],
    ['without a reason', { reason: null }],
  ])('may come with an input that is %s', async (_case, input) => {
    const placed = await placePaidOrder(app, stripe, size)

    await refund(placed, input)

    expect(await find(placed)).toEqual(cancellation('CANCELLED', null))
  })

  test.each([
    ['too long', 'a'.repeat(CANCELLATION_REASON_MAX_LENGTH + 1), 'TOO_LONG'],
    ['only spaces', '   ', 'REQUIRED'],
  ])(
    'is refused when %s, with nothing changed',
    async (_case, reason, code) => {
      const placed = await placePaidOrder(app, stripe, size)

      expect(await refund(placed, { reason })).toMatchObject(
        refusal('VALIDATION_FAILED', { reason: code }),
      )
      expect(await findPaymentState(app, placed)).toEqual(
        paymentStateOf('PROCESSING', 'PAID'),
      )
    },
  )

  test('is refused for a completed order, with nothing changed', async () => {
    const placed = await placePaidOrder(app, stripe, size)
    await query("update orders set status = 'COMPLETED'")

    const answer = await refund(placed, { reason: CANCELLATION_REASON })

    expect(answer).toMatchObject(
      refusal('VALIDATION_FAILED', { reason: 'INVALID' }),
    )
    expect(await find(placed)).toEqual(cancellation('COMPLETED', null))
    expect(await findPaymentState(app, placed)).toEqual(
      paymentStateOf('COMPLETED', 'PAID'),
    )
    expect(await findSubjects(app)).toEqual([])
    expect(stripe.created).toEqual([])
  })

  test('is refused when the refund is pushed again, and stays', async () => {
    const placed = await placePaidOrder(app, stripe, size)
    stripe.nextRefundStatus = 'pending'
    await refund(placed, { reason: CANCELLATION_REASON })
    await waitForRefunds(app)

    const answer = await refund(placed, { reason: 'Another reason' })

    expect(answer).toMatchObject(
      refusal('VALIDATION_FAILED', { reason: 'INVALID' }),
    )
    expect(await find(placed)).toEqual(
      cancellation('CANCELLED', CANCELLATION_REASON),
    )
  })

  test('does not hide that there is no money to return', async () => {
    const placed = await placePaidOrder(app, stripe, size)
    await query("update orders set payment_status = 'UNPAID'")

    const answer = await refund(placed, { reason: CANCELLATION_REASON })

    expect(answer).toMatchObject(refusal('CONFLICT'))
    expect(await find(placed)).toEqual(cancellation('PROCESSING', null))
  })
})
