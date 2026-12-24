import { randomUUID } from 'node:crypto'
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
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  addToCart,
  askCart,
  findSizeId,
  refusal,
} from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startWhileLocked,
} from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  PICKUP_ORDER,
  UNKNOWN_ORDER_ID,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  insertPromoCode,
  placeOrder,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import { APPLY_PROMO_CODE } from '@tests/support/utils/promo-codes.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const STOCK = 5

const DISCOUNTED_PRICE = FULL_PRICE - Math.round(FULL_PRICE / 10)

const LOCK_ORDERS = 'select from orders for update'

function changed(status: string): object {
  return { data: { changeOrderStatus: { status } } }
}

const REFUSED = refusal('VALIDATION_FAILED', { status: 'INVALID' })

describe('changeOrderStatus', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let size: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)

    size = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from promo_codes')
    await query('delete from pgboss.job')
    await query("delete from users where email <> 'admin@example.com'")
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

  function order(): Promise<string> {
    const input = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

    return placeOrder(app, size, input)
  }

  async function orderWithCode(): Promise<string> {
    await insertPromoCode(app, { max_uses: 1 })

    const { cookie } = await addToCart(app, size, 1)

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'SALE' } }, cookie)

    const input = { ...PICKUP_ORDER, expectedTotal: DISCOUNTED_PRICE }

    return placeCart(input, cookie)
  }

  async function placeCart(input: object, cookie: string): Promise<string> {
    const requestId = randomUUID()

    await sendOrder(app, { ...input, requestId }, cookie)

    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from orders where request_id = $1',
      [requestId],
    )

    return rows[0]?.id ?? ''
  }

  function change(
    id: string,
    status: string,
    cookie = admin,
  ): Promise<unknown> {
    const variables = { id, input: { status } }

    return askAs(app, cookie, CHANGE_ORDER_STATUS, variables)
  }

  async function findStatus(): Promise<string> {
    const { rows } = await database.db.$client.query<{ status: string }>(
      'select status from orders',
    )

    return rows[0]?.status ?? ''
  }

  async function findStock(): Promise<unknown> {
    return selectRows(
      app,
      `select stock from product_sizes where id = '${size}'`,
    )
  }

  function findUses(): Promise<unknown[]> {
    return selectRows(app, 'select uses from promo_codes')
  }

  async function findLetters(): Promise<unknown[]> {
    return selectRows(
      app,
      `select data->>'to' as "to", data->>'subject' as subject
      from pgboss.job where name = 'send-email'`,
    )
  }

  async function findLetterText(): Promise<string> {
    const { rows } = await database.db.$client.query<{ text: string }>(
      "select data->>'text' as text from pgboss.job where name = 'send-email'",
    )

    return rows[0]?.text ?? ''
  }

  async function atTheSameMoment(
    ...writes: (() => Promise<unknown>)[]
  ): Promise<string> {
    const results = await startWhileLocked(database, LOCK_ORDERS, ...writes)

    return JSON.stringify(results)
  }

  test.each(['COMPLETED', 'CANCELLED'])(
    'moves a processed order to %s and says who did it',
    async (status) => {
      const id = await order()

      const body = await change(id, status)

      expect(body).toMatchObject({
        data: {
          changeOrderStatus: {
            status,
            statusChangedAt: expect.any(String),
            statusChangedBy: { email: 'admin@example.com', name: null },
          },
        },
      })
    },
  )

  test.each([
    ['CANCELLED', 'COMPLETED'],
    ['CANCELLED', 'PROCESSING'],
    ['CANCELLED', 'CANCELLED'],
    ['COMPLETED', 'CANCELLED'],
    ['COMPLETED', 'PROCESSING'],
    ['COMPLETED', 'COMPLETED'],
  ])('refuses to move a %s order to %s', async (from, to) => {
    const id = await order()
    await change(id, from)
    const stock = await findStock()

    const body = await change(id, to)

    expect(body).toMatchObject(REFUSED)
    expect(await findStock()).toEqual(stock)
    expect(await findStatus()).toBe(from)
  })

  async function payAs(status: string): Promise<void> {
    await query(`update orders set payment_status = '${status}'`)
  }

  test.each([
    ['COMPLETED', 'UNPAID'],
    ['COMPLETED', 'REFUNDING'],
    ['COMPLETED', 'REFUNDED'],
    ['COMPLETED', 'REFUND_FAILED'],
    ['CANCELLED', 'PAID'],
  ])('refuses to make %s an order that is %s', async (status, payment) => {
    const id = await order()
    await payAs(payment)

    const body = await change(id, status)

    expect(body).toMatchObject(REFUSED)
    expect(await findStatus()).toBe('PROCESSING')
    expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
  })

  test.each([
    ['COMPLETED', 'PAID'],
    ['CANCELLED', 'UNPAID'],
    ['CANCELLED', 'REFUNDING'],
    ['CANCELLED', 'REFUNDED'],
    ['CANCELLED', 'REFUND_FAILED'],
  ])('makes %s an order that is %s', async (status, payment) => {
    const id = await order()
    await payAs(payment)

    expect(await change(id, status)).toMatchObject(changed(status))
  })

  test('refuses to move a processed order to PROCESSING', async () => {
    const id = await order()

    expect(await change(id, 'PROCESSING')).toMatchObject(REFUSED)
  })

  test.each(['COMPLETED', 'CANCELLED', 'PROCESSING'])(
    'answers %s for an unknown order with NOT_FOUND',
    async (status) => {
      const body = await change(UNKNOWN_ORDER_ID, status)

      expect(body).toMatchObject(refusal('NOT_FOUND'))
    },
  )

  test('lets a manager change a status', async () => {
    const id = await order()
    const manager = await registerCustomer(app, 'm@example.com', 'secret123')
    await query(
      "update users set role = 'MANAGER' where email = 'm@example.com'",
    )

    expect(await change(id, 'COMPLETED', manager)).toMatchObject(
      changed('COMPLETED'),
    )
  })

  test.each([
    ['a guest', false, 'UNAUTHORIZED'],
    ['a customer', true, 'FORBIDDEN'],
  ])('refuses %s', async (_name, isSigned, code) => {
    const id = await order()
    const cookie = isSigned
      ? await registerCustomer(app, 'u@example.com', 'secret123')
      : ''

    expect(await change(id, 'CANCELLED', cookie)).toMatchObject(refusal(code))
    expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
  })

  test.each([
    ['COMPLETED', 'completed'],
    ['CANCELLED', 'canceled'],
  ])('tells the buyer by email about %s', async (status, label) => {
    const id = await order()
    const token = await findToken(app, id)
    await query('delete from pgboss.job')

    await change(id, status)

    expect(await findLetters()).toEqual([
      {
        to: PICKUP_ORDER.email,
        subject: expect.stringMatching(new RegExp(`^Order #\\d+: ${label}$`)),
      },
    ])
    expect(await findLetterText()).toContain(`/order?token=${token}`)
  })

  test('sends one letter for two cancellations at once', async () => {
    const id = await order()
    await query('delete from pgboss.job')

    await atTheSameMoment(
      () => change(id, 'CANCELLED'),
      () => change(id, 'CANCELLED'),
    )

    expect(await findLetters()).toHaveLength(1)
  })

  test('changes nothing when the letter can not be queued', async () => {
    const id = await orderWithCode()
    await query(`
      create function refuse() returns trigger language plpgsql
        as $$ begin raise exception 'refused'; end $$;
      create trigger refuse before insert on pgboss.job
        for each row when (new.name = 'send-email')
        execute function refuse();
    `)

    const body = await change(id, 'CANCELLED')

    await query('drop function refuse cascade')

    expect(body).toMatchObject(refusal('INTERNAL'))
    expect(await findStatus()).toBe('PROCESSING')
    expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
    expect(await findUses()).toEqual([{ uses: 1 }])
  })

  test('returns the pairs and the use of the code on a cancellation', async () => {
    const id = await orderWithCode()

    expect(await findUses()).toEqual([{ uses: 1 }])

    await change(id, 'CANCELLED')

    expect(await findStock()).toEqual([{ stock: STOCK }])
    expect(await findUses()).toEqual([{ uses: 0 }])
  })

  test('keeps the pairs and the use of a completed order', async () => {
    const id = await orderWithCode()

    await change(id, 'COMPLETED')

    expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
    expect(await findUses()).toEqual([{ uses: 1 }])
  })

  test('returns the use also when the code was renamed', async () => {
    const id = await orderWithCode()
    await query("update promo_codes set code = 'NEW'")

    await change(id, 'CANCELLED')

    expect(await findUses()).toEqual([{ uses: 0 }])
  })

  test('cancels an order whose size the catalog no longer has', async () => {
    const id = await order()
    await query(`update order_items set size_id = null`)

    expect(await change(id, 'CANCELLED')).toMatchObject(changed('CANCELLED'))
    expect(await findStock()).toEqual([{ stock: STOCK - 1 }])
  })

  test('returns each quantity to its size and nothing to a removed one', async () => {
    const second = await findSizeId(app, 'Green', 41)
    const removed = await findSizeId(app, 'Green', 42)
    const { cookie } = await addToCart(app, size, 3)
    await addToCart(app, second, 2, cookie)
    await addToCart(app, removed, 2, cookie)
    const input = { ...PICKUP_ORDER, expectedTotal: 7 * FULL_PRICE }
    const id = await placeCart(input, cookie)
    await query(
      `update order_items set size_id = null where size_id = '${removed}'`,
    )

    await change(id, 'CANCELLED')

    expect(
      await selectRows(
        app,
        `select stock from product_sizes
        where id in ('${size}', '${second}', '${removed}') order by size`,
      ),
    ).toEqual([{ stock: STOCK }, { stock: STOCK }, { stock: STOCK - 2 }])
  })

  test('returns everything once for two cancellations at once', async () => {
    const id = await orderWithCode()
    await query('update promo_codes set uses = 2, max_uses = 5')

    const results = await atTheSameMoment(
      () => change(id, 'CANCELLED'),
      () => change(id, 'CANCELLED'),
    )

    expect(results).toContain('"status":"CANCELLED"')
    expect(results).toContain('"fields":{"status":"INVALID"}')
    expect(await findStock()).toEqual([{ stock: STOCK }])
    expect(await findUses()).toEqual([{ uses: 1 }])
  })

  test('lets one of a cancellation and a completion at once pass', async () => {
    const id = await order()

    const results = await atTheSameMoment(
      () => change(id, 'CANCELLED'),
      () => change(id, 'COMPLETED'),
    )

    expect(results).toContain('"fields":{"status":"INVALID"}')

    const isCancelled = (await findStatus()) === 'CANCELLED'
    const stock = isCancelled ? STOCK : STOCK - 1

    expect(await findStock()).toEqual([{ stock }])
  })
})
