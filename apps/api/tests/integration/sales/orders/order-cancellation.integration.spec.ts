import type { INestApplication } from '@nestjs/common'
import { GraphQLSchemaHost } from '@nestjs/graphql'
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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_ORDER_CANCELLATION,
  CANCELLATION_REASON,
  CHANGE_ORDER_STATUS,
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  confirmEmail,
  createOrderProducts,
  findToken,
  placeOrder,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { OVERDUE_AGE } from '@tests/support/utils/payments.constants'
import {
  ageOrders,
  forgetLetters,
  placeOnlineOrder,
  runPaymentsCheck,
} from '@tests/support/utils/payments.utils'
import { findId } from '@tests/support/utils/products.utils'
import { toSelection } from '@tests/support/utils/schema.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PAGE = { page: 1, pageSize: 20 }

function cancellation(status: string, reason: string | null): object {
  return { data: { adminOrder: { status, cancellationReason: reason } } }
}

function findLetterWith(text: string): object[] {
  return [{ text: expect.stringContaining(text) }]
}

describe('the reason of a cancellation', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'White', 42.5)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await removeSalesData(app)
    await query('update product_sizes set stock = 50')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  async function order(cookie = ''): Promise<string> {
    const input = { ...PICKUP_ORDER, expectedTotal: REDUCED_PRICE }

    const id = await placeOrder(app, size, input, cookie)
    await forgetLetters(app)

    return id
  }

  function change(id: string, input: object): Promise<unknown> {
    return askAs(app, admin, CHANGE_ORDER_STATUS, { id, input })
  }

  function cancel(id: string, reason?: string | null): Promise<unknown> {
    return change(id, { status: 'CANCELLED', reason })
  }

  function find(id: string): Promise<unknown> {
    return askAs(app, admin, ADMIN_ORDER_CANCELLATION, { id })
  }

  function findLetters(): Promise<unknown[]> {
    return selectRows(
      app,
      "select data->>'text' as text from pgboss.job where name = 'send-email'",
    )
  }

  test('is kept trimmed, with its line breaks, and told in the letter', async () => {
    const id = await order()

    await cancel(id, `  ${CANCELLATION_REASON}\nSorry.  `)

    const reason = `${CANCELLATION_REASON}\nSorry.`

    expect(await find(id)).toEqual(cancellation('CANCELLED', reason))
    expect(await findLetters()).toEqual(findLetterWith(`Reason: ${reason}`))
  })

  test.each([
    ['left out', undefined],
    ['null', null],
  ])('may be %s', async (_case, reason) => {
    const id = await order()

    await cancel(id, reason)

    expect(await find(id)).toEqual(cancellation('CANCELLED', null))
    expect(await findLetters()).toEqual([
      { text: expect.not.stringContaining('Reason') },
    ])
  })

  test('takes as many characters as the limit', async () => {
    const id = await order()
    const reason = 'a'.repeat(CANCELLATION_REASON_MAX_LENGTH)

    await cancel(id, reason)

    expect(await find(id)).toEqual(cancellation('CANCELLED', reason))
  })

  test.each([
    ['too long', 'a'.repeat(CANCELLATION_REASON_MAX_LENGTH + 1), 'TOO_LONG'],
    ['empty', '', 'REQUIRED'],
    ['only spaces', '   ', 'REQUIRED'],
  ])('refuses a reason that is %s', async (_case, reason, code) => {
    const id = await order()

    expect(await cancel(id, reason)).toMatchObject(
      refusal('VALIDATION_FAILED', { reason: code }),
    )
    expect(await find(id)).toEqual(cancellation('PROCESSING', null))
  })

  test('is refused with a completion, which changes nothing', async () => {
    const id = await order()

    const answer = await change(id, {
      status: 'COMPLETED',
      reason: CANCELLATION_REASON,
    })

    expect(answer).toMatchObject(
      refusal('VALIDATION_FAILED', { reason: 'INVALID' }),
    )
    expect(await find(id)).toEqual(cancellation('PROCESSING', null))
    expect(await findLetters()).toEqual([])
  })

  test('does not cancel an order that is completed', async () => {
    const id = await order()
    await change(id, { status: 'COMPLETED' })

    const answer = await cancel(id, CANCELLATION_REASON)

    expect(answer).toMatchObject(
      refusal('VALIDATION_FAILED', { status: 'INVALID' }),
    )
    expect(await find(id)).toEqual(cancellation('COMPLETED', null))
  })

  test('is not given when the shop cancels an unpaid order', async () => {
    const placed = await placeOnlineOrder(app, size, {
      expectedTotal: REDUCED_PRICE,
    })
    await ageOrders(app, OVERDUE_AGE)
    await forgetLetters(app)

    await runPaymentsCheck(app)

    expect(await find(placed.id)).toEqual(cancellation('CANCELLED', null))
    expect(await findLetters()).toEqual([
      { text: expect.not.stringContaining('Reason') },
    ])
  })

  test('is shown to the buyer of the order', async () => {
    const buyer = await registerCustomer(app, 'buyer@example.com', 'secret123')
    const id = await order(buyer)
    await cancel(id, CANCELLATION_REASON)
    const token = await findToken(app, id)

    const own = await askAs(
      app,
      buyer,
      'query ($id: ID!) { myOrder(id: $id) { cancellationReason } }',
      { id },
    )
    const emailed = await askAs(
      app,
      '',
      `query ($input: OrderTokenInput!) {
        orderByToken(input: $input) { cancellationReason }
      }`,
      { input: { token } },
    )

    const reason = { cancellationReason: CANCELLATION_REASON }

    expect(own).toEqual({ data: { myOrder: reason } })
    expect(emailed).toEqual({ data: { orderByToken: reason } })
  })

  test('is in no answer of another type', async () => {
    const buyer = await registerCustomer(app, 'other@example.com', 'secret123')
    await confirmEmail(app, 'other@example.com')
    const id = await order(buyer)
    await cancel(id, CANCELLATION_REASON)
    const requestId = await findId(
      app,
      'select request_id as id from orders where id = $1',
      id,
    )
    const { schema } = app.get(GraphQLSchemaHost)

    function select(type: string): string {
      return toSelection(schema.getType(type))
    }

    const answers = await Promise.all([
      askAs(
        app,
        buyer,
        `query ($input: MyOrdersInput!) {
          myOrders(input: $input)${select('OrdersPage')}
        }`,
        { input: PAGE },
      ),
      askAs(
        app,
        '',
        `query ($input: OrderRequestInput!) {
          orderByRequest(input: $input)${select('Order')}
        }`,
        { input: { requestId } },
      ),
      askAs(
        app,
        '',
        `query ($input: GuestOrdersInput!) {
          guestOrders(input: $input)${select('GuestOrdersPage')}
        }`,
        { input: PAGE },
      ),
      askAs(
        app,
        '',
        `query ($id: ID!) { guestOrder(id: $id)${select('GuestOrder')} }`,
        { id },
      ),
    ])

    for (const answer of answers) {
      expect(answer).not.toHaveProperty('errors')
      expect(JSON.stringify(answer)).toContain(id)
      expect(JSON.stringify(answer)).not.toContain(CANCELLATION_REASON)
    }
  })

  test.each(['myOrders', 'orderByRequest', 'guestOrders', 'guestOrder'])(
    'is no field of %s',
    async (operation) => {
      const { schema } = app.get(GraphQLSchemaHost)
      const answer = schema.getQueryType()?.getFields()[operation]?.type

      const selection = toSelection(answer)

      expect(selection).toContain('id')
      expect(selection).not.toContain('cancellationReason')
    },
  )
})
