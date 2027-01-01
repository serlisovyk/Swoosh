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
import { ProductsService } from '@/modules/catalog/products'
import { UsersService } from '@/modules/identity/users'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { findSizeId } from '@tests/support/utils/cart.utils'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import {
  PICKUP_ORDER,
  REDUCED_PRICE,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
  removeSalesData,
} from '@tests/support/utils/orders.utils'
import { findId } from '@tests/support/utils/products.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const ADMIN_SEARCH = `query ($text: String!) {
  adminSearch(text: $text) {
    orders { total items { id } }
    individualOrders { total items { id } }
    contactRequests { total items { id } }
    products { total items { name } }
    customers { total items { email } }
  }
}`

const NOTHING = { total: 0, items: [] }

function found(groups: object): object {
  return {
    data: {
      adminSearch: {
        orders: NOTHING,
        individualOrders: NOTHING,
        contactRequests: NOTHING,
        products: NOTHING,
        customers: NOTHING,
        ...groups,
      },
    },
  }
}

function only(...ids: string[]): object {
  return { total: ids.length, items: ids.map((id) => ({ id })) }
}

describe('the search of the staff across the sections', () => {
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
    await database.db.$client.query('delete from individual_orders')
    await database.db.$client.query('delete from contact_requests')
    await database.db.$client.query('update product_sizes set stock = 50')
  })

  afterEach(() => void jest.restoreAllMocks())

  afterAll(() => app.close())

  function search(text: string, cookie = admin): Promise<unknown> {
    return askAs(app, cookie, ADMIN_SEARCH, { text })
  }

  function order(): Promise<string> {
    const input = { ...PICKUP_ORDER, expectedTotal: REDUCED_PRICE }

    return placeOrder(app, size, input)
  }

  async function sendIndividualOrder(
    name: string,
    status = 'NEW',
  ): Promise<string> {
    const id = await findId(
      app,
      `insert into individual_orders (name, phone, email, message)
       values ($1, '12025550199', 'john@example.org', 'Size 42')
       returning id`,
      name,
    )

    await change('individual_orders', id, `status = '${status}'`)

    return id
  }

  async function sendContactRequest(
    name: string,
    status = 'NEW',
  ): Promise<string> {
    const id = await findId(
      app,
      `insert into contact_requests (name, email, message)
       values ($1, 'john@example.org', 'Hello')
       returning id`,
      name,
    )

    await change('contact_requests', id, `status = '${status}'`)

    return id
  }

  async function change(
    table: string,
    id: string,
    assignments: string,
  ): Promise<void> {
    await database.db.$client.query(
      `update ${table} set ${assignments} where id = $1`,
      [id],
    )
  }

  async function registerWithRole(role: string): Promise<string> {
    const email = `${role.toLowerCase()}@example.com`
    const cookie = await registerCustomer(app, email, 'secret123')

    await database.db.$client.query(
      'update users set role = $1 where email = $2',
      [role, email],
    )

    return cookie
  }

  test('finds an order by its whole number', async () => {
    const wanted = await order()
    await order()
    const { rows } = await database.db.$client.query<{ number: number }>(
      'select number from orders where id = $1',
      [wanted],
    )

    const body = await search(String(rows[0]?.number))

    expect(body).toMatchObject(found({ orders: only(wanted) }))
  })

  test('finds an order and both kinds of requests by a name', async () => {
    const placed = await order()
    const wanted = await sendIndividualOrder('Jane Roe')
    const written = await sendContactRequest('Mary Jane')
    await sendIndividualOrder('John Roe')
    await sendContactRequest('John Roe')

    const body = await search(' jane ')

    expect(body).toMatchObject(
      found({
        orders: only(placed),
        individualOrders: only(wanted),
        contactRequests: only(written),
      }),
    )
  })

  test('finds a product by its name, a draft too', async () => {
    await database.db.$client.query(
      `update products set published_at = null, is_withdrawn = true
       where slug = 'forum'`,
    )

    const body = await search('forum')

    expect(body).toMatchObject(
      found({ products: { total: 1, items: [{ name: 'Forum' }] } }),
    )
  })

  test('finds buyers by a name or an email, without the staff', async () => {
    await registerWithRole('USER')
    await registerWithRole('MANAGER')
    await database.db.$client.query(
      `update users set name = 'Jane Roe' where email <> 'admin@example.com'`,
    )
    const buyers = { total: 1, items: [{ email: 'user@example.com' }] }

    expect(await search('roe')).toMatchObject(found({ customers: buyers }))
    expect(await search('user@exa')).toMatchObject(found({ customers: buyers }))
    expect(await search('manager@exa')).toMatchObject(found({}))
  })

  test('gives the first five of a group and counts all', async () => {
    const newestFirst: string[] = []

    for (let day = 1; day <= 6; day += 1) {
      const id = await sendContactRequest('Jane Roe')

      await change('contact_requests', id, `created_at = '2026-01-0${day}'`)
      newestFirst.unshift(id)
    }

    const body = await search('roe')

    expect(body).toMatchObject(
      found({
        contactRequests: {
          total: 6,
          items: newestFirst.slice(0, 5).map((id) => ({ id })),
        },
      }),
    )
  })

  test('leaves spam out', async () => {
    await sendIndividualOrder('Jane Roe', 'SPAM')
    await sendContactRequest('Jane Roe', 'SPAM')

    expect(await search('roe')).toMatchObject(found({}))
  })

  test('closes products and customers to a manager and does not search them', async () => {
    const manager = await registerWithRole('MANAGER')
    const written = await sendContactRequest('Air Max')
    const findProducts = jest.spyOn(ProductsService.prototype, 'findPage')
    const findUsers = jest.spyOn(UsersService.prototype, 'findPage')

    const body = await search('air max', manager)

    expect(body).toMatchObject(
      found({
        contactRequests: only(written),
        products: null,
        customers: null,
      }),
    )
    expect(findProducts).not.toHaveBeenCalled()
    expect(findUsers).not.toHaveBeenCalled()
  })

  test('refuses a guest and a buyer', async () => {
    const buyer = await registerWithRole('USER')

    expect(await search('jane', '')).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await search('jane', buyer)).toMatchObject(refusal('FORBIDDEN'))
  })

  test.each([
    [' a ', 'TOO_SHORT'],
    ['   ', 'REQUIRED'],
    ['', 'REQUIRED'],
    ['a'.repeat(101), 'TOO_LONG'],
  ])('refuses the text "%s" as %s', async (text, code) => {
    expect(await search(text)).toMatchObject(
      refusal('VALIDATION_FAILED', { text: code }),
    )
  })

  test.each(['zq', 'z'.repeat(100)])('takes the text "%s"', async (text) => {
    expect(await search(text)).toMatchObject(found({}))
  })

  test('allows 60 calls a minute', async () => {
    jest.restoreAllMocks()

    for (let call = 0; call < 60; call += 1) {
      expect(await search('nobody')).toMatchObject(found({}))
    }

    expect(await search('nobody')).toMatchObject(refusal('TOO_MANY_REQUESTS'))
  })
})
