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
import { STAFF_NOTE_MAX_LENGTH } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_ORDER_NOTE,
  CHANGE_ORDER_NOTE,
  CHANGE_ORDER_STATUS,
  LOCK_ORDERS,
  PICKUP_ORDER,
  REDUCED_PRICE,
  UNKNOWN_ORDER_ID,
} from '@tests/support/utils/orders.constants'
import {
  confirmEmail,
  createOrderProducts,
  findToken,
  placeOrder,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { COMPLETED } from '@tests/support/utils/payments.constants'
import {
  fakeStripe,
  notify,
  openSession,
  placeOnlineOrder,
  toPaidSession,
} from '@tests/support/utils/payments.utils'
import { findId } from '@tests/support/utils/products.utils'
import { toSelection } from '@tests/support/utils/schema.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PAGE = { page: 1, pageSize: 20 }

const NOTE = 'Agreed by phone to hand over at noon'

function noted(note: string | null, noteVersion: number): object {
  return { data: { changeOrderNote: { note, noteVersion } } }
}

describe('the note of the staff on an order', () => {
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

  async function query(text: string, values: unknown[] = []): Promise<void> {
    await database.db.$client.query(text, values)
  }

  function order(changes: object = {}, cookie = ''): Promise<string> {
    const input = {
      ...PICKUP_ORDER,
      expectedTotal: REDUCED_PRICE,
      ...changes,
    }

    return placeOrder(app, size, input, cookie)
  }

  function change(id: string, input: object, cookie = admin): Promise<unknown> {
    return askAs(app, cookie, CHANGE_ORDER_NOTE, { id, input })
  }

  function find(id: string): Promise<unknown> {
    return askAs(app, admin, ADMIN_ORDER_NOTE, { id })
  }

  async function registerAs(role: string): Promise<string> {
    const cookie = await registerCustomer(app, 'a@example.com', 'secret123')

    await query(`update users set role = $1 where email = 'a@example.com'`, [
      role,
    ])

    return cookie
  }

  test('is empty on a new order', async () => {
    const id = await order()

    expect(await find(id)).toEqual({
      data: { adminOrder: { note: null, noteVersion: 1 } },
    })
  })

  test('is saved, changed and removed', async () => {
    const id = await order()

    const saved = await change(id, { note: `  ${NOTE}  `, version: 1 })
    const changed = await change(id, { note: 'Call first', version: 2 })

    expect(saved).toMatchObject(noted(NOTE, 2))
    expect(changed).toMatchObject(noted('Call first', 3))
    expect(await find(id)).toMatchObject({
      data: { adminOrder: { note: 'Call first', noteVersion: 3 } },
    })

    expect(await change(id, { note: null, version: 3 })).toMatchObject(
      noted(null, 4),
    )
  })

  test('is kept when the input leaves it out', async () => {
    const id = await order()
    await change(id, { note: NOTE, version: 1 })

    const answer = await change(id, { version: 2 })

    expect(answer).toMatchObject(noted(NOTE, 3))
  })

  test('takes as many characters as the limit', async () => {
    const id = await order()
    const note = 'a'.repeat(STAFF_NOTE_MAX_LENGTH)

    expect(await change(id, { note, version: 1 })).toMatchObject(noted(note, 2))
  })

  test.each([
    ['too long', 'a'.repeat(STAFF_NOTE_MAX_LENGTH + 1), 'TOO_LONG'],
    ['empty', '', 'REQUIRED'],
    ['only spaces', '   ', 'REQUIRED'],
  ])('refuses a note that is %s', async (_, note, code) => {
    const id = await order()

    expect(await change(id, { note, version: 1 })).toMatchObject(
      refusal('VALIDATION_FAILED', { note: code }),
    )
  })

  test('refuses a version below one', async () => {
    const id = await order()

    expect(await change(id, { note: NOTE, version: 0 })).toMatchObject(
      refusal('VALIDATION_FAILED', { version: 'INVALID' }),
    )
  })

  test('refuses a version that is no longer the current one', async () => {
    const id = await order()
    await change(id, { note: NOTE, version: 1 })

    const answer = await change(id, { note: 'Unseen', version: 1 })

    expect(answer).toMatchObject(
      refusal('VALIDATION_FAILED', { version: 'CHANGED' }),
    )
    expect(await find(id)).toMatchObject({
      data: { adminOrder: { note: NOTE, noteVersion: 2 } },
    })
  })

  test('passes only one of two changes at one moment', async () => {
    const id = await order()

    const results = await startWhileLocked(
      database,
      LOCK_ORDERS,
      () => change(id, { note: 'First', version: 1 }),
      () => change(id, { note: 'Second', version: 1 }),
    )

    const answers = JSON.stringify(results)

    expect(answers.match(/"noteVersion":2/g)).toHaveLength(1)
    expect(answers.match(/"version":"CHANGED"/g)).toHaveLength(1)
  })

  test('refuses an order that does not exist', async () => {
    const input = { note: NOTE, version: 1 }

    expect(await change(UNKNOWN_ORDER_ID, input)).toMatchObject(
      refusal('NOT_FOUND'),
    )
  })

  test('refuses an id that is no UUID', async () => {
    const input = { note: NOTE, version: 1 }

    expect(await change('10001', input)).toMatchObject(refusal('BAD_REQUEST'))
  })

  test('is changed by a manager', async () => {
    const id = await order()
    const manager = await registerAs('MANAGER')

    const answer = await change(id, { note: NOTE, version: 1 }, manager)

    expect(answer).toMatchObject(noted(NOTE, 2))
  })

  test('is closed to a buyer and to a guest', async () => {
    const id = await order()
    const buyer = await registerAs('USER')
    const input = { note: NOTE, version: 1 }

    expect(await change(id, input, buyer)).toMatchObject(refusal('FORBIDDEN'))
    expect(await change(id, input, '')).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await find(id)).toMatchObject({
      data: { adminOrder: { note: null } },
    })
  })

  test('leaves the status of the order, and the status leaves it', async () => {
    const id = await order()

    const saved = await change(id, { note: NOTE, version: 1 })
    await askAs(app, admin, CHANGE_ORDER_STATUS, {
      id,
      input: { status: 'COMPLETED' },
    })

    expect(saved).toMatchObject({
      data: { changeOrderNote: { status: 'PROCESSING' } },
    })
    expect(await find(id)).toMatchObject({
      data: { adminOrder: { note: NOTE, noteVersion: 2 } },
    })
  })

  test('can be changed on a completed order', async () => {
    const id = await order()
    await askAs(app, admin, CHANGE_ORDER_STATUS, {
      id,
      input: { status: 'COMPLETED' },
    })

    const answer = await change(id, { note: NOTE, version: 1 })

    expect(answer).toMatchObject(noted(NOTE, 2))
  })

  test('goes into no letter and no message', async () => {
    const stripe = fakeStripe(app)
    const placed = await placeOnlineOrder(app, size, {
      expectedTotal: REDUCED_PRICE,
    })
    await change(placed.id, { note: NOTE, version: 1 })
    await query('delete from pgboss.job')
    const session = await openSession(app, stripe, placed)

    await notify(app, COMPLETED, toPaidSession(session))
    await askAs(app, admin, CHANGE_ORDER_STATUS, {
      id: placed.id,
      input: { status: 'COMPLETED' },
    })

    const jobs = await selectRows(app, 'select data from pgboss.job')

    expect(jobs).toHaveLength(3)
    expect(JSON.stringify(jobs)).not.toContain(NOTE)
  })

  test('is in no answer of another type', async () => {
    const buyer = await registerCustomer(app, 'buyer@example.com', 'secret123')
    await confirmEmail(app, 'buyer@example.com')
    const id = await order({}, buyer)
    await change(id, { note: NOTE, version: 1 })
    const token = await findToken(app, id)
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
        admin,
        `query ($input: AdminOrdersInput!) {
          adminOrders(input: $input)${select('OrderDetailsPage')}
        }`,
        { input: PAGE },
      ),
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
        buyer,
        `query ($id: ID!) { myOrder(id: $id)${select('OrderDetails')} }`,
        { id },
      ),
      askAs(
        app,
        '',
        `query ($input: OrderTokenInput!) {
          orderByToken(input: $input)${select('OrderDetails')}
        }`,
        { input: { token } },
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
      expect(JSON.stringify(answer)).not.toContain(NOTE)
    }
  })

  test.each(['adminOrders', 'myOrder', 'guestOrder'])(
    'is no field of %s',
    async (operation) => {
      const { schema } = app.get(GraphQLSchemaHost)
      const answer = schema.getQueryType()?.getFields()[operation]?.type

      const selection = toSelection(answer)

      expect(selection).toContain('id')
      expect(selection).not.toContain('note')
    },
  )
})
