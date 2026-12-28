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
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  addToCart,
  findSizeId,
  findStock,
} from '@tests/support/utils/cart.utils'
import { startWhileLocked } from '@tests/support/utils/database.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADDRESS,
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  LOCK_ORDERS,
  PICKUP_ORDER,
  STOCK,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  insertPromoCode,
  placeCartOrder,
  placeOrder,
  removeSalesData,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { applyCode } from '@tests/support/utils/promo-codes.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const DISCOUNTED_PRICE = FULL_PRICE - Math.round(FULL_PRICE / 10)

const TO_THE_DOOR = {
  deliveryMethod: 'COURIER',
  shopId: undefined,
  address: ADDRESS,
  expectedTotal: FULL_PRICE + 1000,
}

function changed(status: string): object {
  return { data: { changeOrderStatus: { status } } }
}

describe('changeOrderStatus', () => {
  let app: INestApplication
  let database: DatabaseService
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

    await removeSalesData(app)
    await query(`update product_sizes set stock = ${STOCK}`)
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  async function query(text: string): Promise<void> {
    await database.db.$client.query(text)
  }

  function order(changes: object = {}): Promise<string> {
    const input = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE, ...changes }

    return placeOrder(app, size, input)
  }

  async function orderWithCode(): Promise<string> {
    await insertPromoCode(app, { max_uses: 1 })

    const { cookie } = await addToCart(app, size, 1)

    await applyCode(app, 'SALE', cookie)

    const input = { ...PICKUP_ORDER, expectedTotal: DISCOUNTED_PRICE }

    return placeCartOrder(app, input, cookie)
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

  test.each([
    ['SENT', 'ready for pickup'],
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

  test.each([
    [
      'a pickup',
      {},
      'ready for pickup',
      'Store: Swoosh Central, 12 Central Street',
    ],
    ['a courier', TO_THE_DOOR, 'on its way', 'View order'],
  ])(
    'sends one letter for each step of %s order',
    async (_name, changes, label, line) => {
      const id = await order(changes)
      await query('delete from pgboss.job')

      await change(id, 'SENT')
      await change(id, 'SENT')

      expect(await findLetters()).toEqual([
        {
          to: PICKUP_ORDER.email,
          subject: expect.stringMatching(new RegExp(`^Order #\\d+: ${label}$`)),
        },
      ])
      expect(await findLetterText()).toContain(`is now ${label}.`)
      expect(await findLetterText()).toContain(line)

      await change(id, 'COMPLETED')

      expect(await findLetters()).toHaveLength(2)
    },
  )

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
    expect(await findStock(app, size)).toEqual([{ stock: STOCK - 1 }])
    expect(await findUses()).toEqual([{ uses: 1 }])
  })

  test('returns the pairs and the use of the code on a cancellation', async () => {
    const id = await orderWithCode()

    expect(await findUses()).toEqual([{ uses: 1 }])

    await change(id, 'CANCELLED')

    expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
    expect(await findUses()).toEqual([{ uses: 0 }])
  })

  test('keeps the pairs and the use of a completed order', async () => {
    const id = await orderWithCode()

    await change(id, 'COMPLETED')

    expect(await findStock(app, size)).toEqual([{ stock: STOCK - 1 }])
    expect(await findUses()).toEqual([{ uses: 1 }])
  })

  test('keeps the pairs and the use of a sent order', async () => {
    const id = await orderWithCode()

    await change(id, 'SENT')

    expect(await findStock(app, size)).toEqual([{ stock: STOCK - 1 }])
    expect(await findUses()).toEqual([{ uses: 1 }])
  })

  test('returns the pairs and the use of a canceled sent order', async () => {
    const id = await orderWithCode()
    await change(id, 'SENT')

    await change(id, 'CANCELLED')

    expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
    expect(await findUses()).toEqual([{ uses: 0 }])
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
    expect(await findStock(app, size)).toEqual([{ stock: STOCK - 1 }])
  })

  test('returns each quantity to its size and nothing to a removed one', async () => {
    const second = await findSizeId(app, 'Green', 41)
    const removed = await findSizeId(app, 'Green', 42)
    const { cookie } = await addToCart(app, size, 3)
    await addToCart(app, second, 2, cookie)
    await addToCart(app, removed, 2, cookie)
    const input = { ...PICKUP_ORDER, expectedTotal: 7 * FULL_PRICE }
    const id = await placeCartOrder(app, input, cookie)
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
    expect(await findStock(app, size)).toEqual([{ stock: STOCK }])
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

    expect(await findStock(app, size)).toEqual([{ stock }])
  })
})
