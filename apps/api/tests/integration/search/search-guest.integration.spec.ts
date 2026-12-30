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
import { askAs } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import { PERSONAL_ORDER } from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  findToken,
  placeOrder,
} from '@tests/support/utils/orders.utils'
import { countQueries } from '@tests/support/utils/products.utils'
import { toSelection } from '@tests/support/utils/schema.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const GUEST_SEARCH = `query ($text: String!) {
  guestSearch(text: $text) {
    orders { total statusCounts { count } items { id } }
    products { total items { name } }
  }
}`

const NOTHING = { total: 0, items: [] }

const NO_ORDERS = {
  ...NOTHING,
  statusCounts: [{ count: 0 }, { count: 0 }, { count: 0 }, { count: 0 }],
}

function found(groups: object): object {
  return {
    data: {
      guestSearch: { orders: NO_ORDERS, products: NOTHING, ...groups },
    },
  }
}

describe('the search of a guest of the admin panel', () => {
  let app: INestApplication
  let database: DatabaseService
  let order: string
  let number: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    const size = await findSizeId(app, 'White', 42.5)

    await database.db.$client.query('update product_sizes set stock = 50')

    acceptCaptcha()
    order = await placeOrder(app, size, {
      ...PERSONAL_ORDER,
      expectedTotal: 10_000,
    })
    jest.restoreAllMocks()

    const { rows } = await database.db.$client.query<{ number: number }>(
      'select number from orders where id = $1',
      [order],
    )

    number = String(rows[0]?.number)
  })

  beforeEach(acceptEveryCall)

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function search(text: string): Promise<unknown> {
    return askAs(app, '', GUEST_SEARCH, { text })
  }

  test('finds an order by its whole number', async () => {
    const body = await search(` ${number} `)

    expect(body).toMatchObject(
      found({ orders: { total: 1, items: [{ id: order }] } }),
    )
  })

  test('finds a product by its name', async () => {
    const body = await search('forum')

    expect(body).toMatchObject(
      found({ products: { total: 1, items: [{ name: 'Forum' }] } }),
    )
  })

  test.each([
    PERSONAL_ORDER.firstName,
    PERSONAL_ORDER.email,
    PERSONAL_ORDER.phone,
    '00',
    '#10001',
    '1000000000',
    '99999999999999999999',
  ])('finds nothing by "%s" and asks for no order', async (text) => {
    const query = jest.spyOn(database.db.$client, 'query')

    const body = await search(text)

    expect(body).toMatchObject(found({}))
    expect(JSON.stringify(query.mock.calls)).not.toContain('\\"orders\\"')
  })

  test('tells nothing about the buyer in any field', async () => {
    const { schema } = app.get(GraphQLSchemaHost)
    const answerType = schema.getType('GuestSearch')

    const everyField = `query ($text: String!) {
      guestSearch(text: $text)${toSelection(answerType)}
    }`

    const { address, firstName, lastName, email, phone, comment } =
      PERSONAL_ORDER
    const personal = [
      firstName,
      lastName,
      email,
      phone,
      comment,
      ...Object.values(address),
      await findToken(app, order),
    ]

    const body = await askAs(app, '', everyField, { text: number })

    const answer = JSON.stringify(body).toLowerCase()
    const leaked = personal.filter((value) =>
      answer.includes(value.toLowerCase()),
    )

    expect(leaked).toEqual([])
    expect(body).toMatchObject(
      found({ orders: { total: 1, items: [{ id: order }] } }),
    )
  })

  test.each([
    [' a ', 'TOO_SHORT'],
    ['   ', 'REQUIRED'],
    ['a'.repeat(101), 'TOO_LONG'],
  ])('refuses the text "%s" without a query', async (text, code) => {
    let body: unknown

    const queries = await countQueries(app, async () => {
      body = await search(text)
    })

    expect(body).toMatchObject(refusal('VALIDATION_FAILED', { text: code }))
    expect(queries).toBe(0)
  })

  test('allows 30 calls a minute, counted apart from the list', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 30; call += 1) {
      expect(await search('nobody')).toMatchObject(found({}))
    }

    expect(await search('nobody')).toMatchObject(refusal('TOO_MANY_REQUESTS'))

    const list = await askAs(
      app,
      '',
      'query { guestOrders(input: {}) { total } }',
    )

    expect(list).toMatchObject({ data: { guestOrders: { total: 1 } } })
  })
})
