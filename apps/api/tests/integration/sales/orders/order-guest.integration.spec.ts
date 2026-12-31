import { randomUUID } from 'node:crypto'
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
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal, refusalWith } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  ADMIN_ORDER,
  ADMIN_ORDERS,
  MY_ORDER,
  ORDER_BY_REQUEST,
  ORDER_BY_TOKEN,
  PERSONAL_ORDER,
  PERSONAL_PROMO_CODE,
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { PAY_ORDER } from '@tests/support/utils/payments.constants'
import { findId } from '@tests/support/utils/products.utils'
import { toSelection } from '@tests/support/utils/schema.utils'
import { CENTRAL_SHOP_ID } from '@tests/support/utils/shop.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const PAGE = { page: 1, pageSize: 20 }

const GUEST_ORDER_LIST = `query ($input: GuestOrdersInput!) {
  guestOrders(input: $input) {
    total
    statusCounts { status count }
    items { id total }
  }
}`

function listed(...ids: string[]): object {
  return {
    data: {
      guestOrders: { total: ids.length, items: ids.map((id) => ({ id })) },
    },
  }
}

function counted(
  processing: number,
  sent: number,
  completed: number,
  cancelled: number,
): object {
  return {
    data: {
      guestOrders: {
        statusCounts: [
          { status: 'PROCESSING', count: processing },
          { status: 'SENT', count: sent },
          { status: 'COMPLETED', count: completed },
          { status: 'CANCELLED', count: cancelled },
        ],
      },
    },
  }
}

describe('the orders that a guest of the admin panel sees', () => {
  let app: INestApplication
  let database: DatabaseService
  let size: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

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

  async function change(id: string, assignments: string): Promise<void> {
    await query(`update orders set ${assignments} where id = $1`, [id])
  }

  async function findNumber(id: string): Promise<number> {
    const { rows } = await database.db.$client.query<{ number: number }>(
      'select number from orders where id = $1',
      [id],
    )

    return rows[0]?.number ?? 0
  }

  function ask(input: object = {}, cookie = ''): Promise<unknown> {
    const variables = { input: { ...PAGE, ...input } }

    return askAs(app, cookie, GUEST_ORDER_LIST, variables)
  }

  function askForEveryField(): Promise<unknown> {
    const { schema } = app.get(GraphQLSchemaHost)
    const page = schema.getType('GuestOrdersPage')

    const everyField = `query ($input: GuestOrdersInput!) {
      guestOrders(input: $input)${toSelection(page)}
    }`

    return askAs(app, '', everyField, { input: PAGE })
  }

  test('tells nothing about the buyer in any field', async () => {
    const cookie = await registerCustomer(
      app,
      'account@example.org',
      'secret123',
    )
    const requestId = randomUUID()
    const delivered = await order(
      { ...PERSONAL_ORDER, requestId, expectedTotal: 10_000 },
      cookie,
    )
    const pickedUp = await order({
      ...PERSONAL_ORDER,
      address: undefined,
      deliveryMethod: 'PICKUP',
      shopId: CENTRAL_SHOP_ID,
    })

    await change(
      pickedUp,
      `promo_code = '${PERSONAL_PROMO_CODE}', promo_discount = 500`,
    )

    const { address, firstName, lastName, email, phone, comment } =
      PERSONAL_ORDER
    const accountId = await findId(
      app,
      'select id from users where email = $1',
      'account@example.org',
    )
    const personal = [
      firstName,
      lastName,
      email,
      phone,
      comment,
      ...Object.values(address),
      PERSONAL_PROMO_CODE,
      requestId,
      await findToken(app, delivered),
      await findToken(app, pickedUp),
      'account@example.org',
      accountId,
    ]

    const body = await askForEveryField()

    const answer = JSON.stringify(body).toLowerCase()
    const found = personal.filter((value) =>
      answer.includes(value.toLowerCase()),
    )

    expect(found).toEqual([])
    expect(body).toMatchObject({
      data: {
        guestOrders: {
          total: 2,
          items: [
            {
              id: pickedUp,
              promoDiscount: 500,
              shop: { name: expect.any(String), address: expect.any(String) },
              items: [{ name: 'Air Max', productSlug: 'air-max' }],
            },
            { id: delivered, shop: null },
          ],
        },
      },
    })
  })

  test.each(['USER', 'MANAGER'])(
    'answers a signed-in %s as anyone',
    async (role) => {
      const id = await order()
      const cookie = await registerCustomer(app, 'a@example.com', 'secret123')
      await query(`update users set role = $1 where email = 'a@example.com'`, [
        role,
      ])

      expect(await ask({}, cookie)).toMatchObject(listed(id))
    },
  )

  test('leaves the list and the page of the staff closed', async () => {
    const id = await order()

    const list = await askAs(app, '', ADMIN_ORDERS, { input: PAGE })

    expect(list).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await askAs(app, '', ADMIN_ORDER, { id })).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
  })

  test('keeps the orders of each filter', async () => {
    const cash = await order()
    const paid = await order()
    await change(
      paid,
      `payment_method = 'ONLINE', payment_status = 'PAID',
       delivery_method = 'COURIER', status = 'COMPLETED'`,
    )

    expect(await ask({ status: 'COMPLETED' })).toMatchObject(listed(paid))
    expect(await ask({ paymentStatus: 'PAID' })).toMatchObject(listed(paid))
    expect(await ask({ paymentMethod: 'CASH' })).toMatchObject(listed(cash))
    expect(await ask({ deliveryMethod: 'PICKUP' })).toMatchObject(listed(cash))
  })

  test('sorts by number and by total in both directions', async () => {
    const cheap = await order()
    const dear = await order()
    await change(cheap, `created_at = now() + interval '1 hour'`)
    await change(dear, 'delivery_price = 100')

    expect(await ask({ sort: 'NUMBER_ASC' })).toMatchObject(listed(cheap, dear))
    expect(await ask({ sort: 'NUMBER_DESC' })).toMatchObject(
      listed(dear, cheap),
    )
    expect(await ask({ sort: 'TOTAL_ASC' })).toMatchObject(listed(cheap, dear))
    expect(await ask({ sort: 'TOTAL_DESC' })).toMatchObject(listed(dear, cheap))
  })

  test('gives one page', async () => {
    const first = await order()
    await order()

    const body = await ask({ page: 2, pageSize: 1 })

    expect(body).toMatchObject({
      data: { guestOrders: { total: 2, items: [{ id: first }] } },
    })
  })

  test('finds an order by its whole number', async () => {
    const wanted = await order()
    await order()
    const number = await findNumber(wanted)

    const body = await ask({ number })

    expect(body).toMatchObject(listed(wanted))
    expect(body).toMatchObject(counted(1, 0, 0, 0))
    expect(await ask({ number: Math.floor(number / 10) })).toMatchObject(
      listed(),
    )
  })

  test.each([0, -1])('refuses the number %s', async (number) => {
    expect(await ask({ number })).toMatchObject(
      refusal('VALIDATION_FAILED', { number: expect.any(String) }),
    )
  })

  test.each(['search', 'email'])('takes no %s', async (field) => {
    const body = await ask({ [field]: 'jane' })

    expect(body).toMatchObject({
      errors: [{ message: expect.stringContaining(`"${field}"`) }],
    })
    expect(body).not.toHaveProperty('data')
  })

  test('counts every status under the filters, not under the chosen one', async () => {
    await order()
    const completed = await order()
    const cancelled = await order()
    const sent = await order()
    await change(sent, `status = 'SENT'`)
    await change(completed, `status = 'COMPLETED'`)
    await change(cancelled, `status = 'CANCELLED'`)

    const body = await ask({ status: 'COMPLETED' })

    expect(body).toMatchObject(counted(1, 1, 1, 1))
    expect(body).toMatchObject(listed(completed))
  })

  test('gives an id that alone neither opens nor pays the order', async () => {
    const id = await order({ paymentMethod: 'ONLINE' })
    const buyer = await registerCustomer(app, 'other@example.com', 'secret123')
    const notFound = refusalWith({ code: 'NOT_FOUND' })

    expect(await ask()).toMatchObject(listed(id))
    expect(await askAs(app, '', MY_ORDER, { id })).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
    expect(await askAs(app, buyer, MY_ORDER, { id })).toMatchObject(notFound)
    expect(
      await askAs(app, '', ORDER_BY_TOKEN, { input: { token: id } }),
    ).toMatchObject(notFound)
    expect(
      await askAs(app, '', ORDER_BY_REQUEST, { input: { requestId: id } }),
    ).toMatchObject(notFound)

    for (const proof of [{ orderId: id }, { token: id }, { requestId: id }]) {
      expect(await askAs(app, '', PAY_ORDER, { input: proof })).toMatchObject(
        notFound,
      )
    }

    expect(
      await askAs(app, buyer, PAY_ORDER, { input: { orderId: id } }),
    ).toMatchObject(notFound)
  })

  test('allows 30 calls a minute', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 30; call += 1) {
      expect(await ask()).toMatchObject(listed())
    }

    expect(await ask()).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
