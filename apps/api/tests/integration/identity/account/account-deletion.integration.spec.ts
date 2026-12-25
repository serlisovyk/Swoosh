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
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { addToCart, findSizeId, refusal } from '@tests/support/utils/cart.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  ADMIN_ORDER,
  CHANGE_ORDER_STATUS,
  FULL_PRICE,
  MY_ORDERS,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
import {
  confirmEmail,
  createOrderProducts,
  placeOrder,
  selectRows,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const EMAIL = 'jane@example.com'

const ADMIN_EMAIL = 'admin@example.com'

const PASSWORD = 'secret123'

const DELETE_ACCOUNT = `mutation ($input: DeleteAccountInput!) {
  deleteAccount(input: $input)
}`

const LOGIN = `mutation ($input: LoginInput!) {
  login(input: $input) { email }
}`

const INPUT = { currentPassword: PASSWORD }

const ORDER = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

const DELETED = { data: { deleteAccount: true } }

const UNAUTHORIZED = { errors: [{ extensions: { code: 'UNAUTHORIZED' } }] }

const LAST_ADMIN = {
  errors: [
    {
      message: 'The last administrator keeps the account',
      extensions: { code: 'CONFLICT' },
    },
  ],
}

describe('deletion of an account', () => {
  let app: INestApplication
  let database: DatabaseService
  let admin: string
  let buyer: string
  let sizeId: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    admin = await createOrderProducts(app)
    sizeId = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from pgboss.job')
    await query(`delete from users where email <> '${ADMIN_EMAIL}'`)
    await query('update product_sizes set stock = 5')
    await query("update users set role = 'ADMIN'")

    buyer = await registerCustomer(app, EMAIL, PASSWORD)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  function query(text: string): Promise<unknown> {
    return database.db.$client.query(text)
  }

  function rows(text: string): Promise<unknown[]> {
    return selectRows(app, text)
  }

  function remove(as = buyer, input: object = INPUT): Promise<unknown> {
    return askAs(app, as, DELETE_ACCOUNT, { input })
  }

  function me(as = buyer): Promise<unknown> {
    return askAs(app, as, '{ me { email } }')
  }

  async function logIn(): Promise<unknown> {
    const input = { email: EMAIL, password: PASSWORD }
    const headers = { 'cf-turnstile-token': 'a-token' }

    const response = await postQuery(app, LOGIN, { input }, headers)

    return response.json()
  }

  function findBuyers(): Promise<unknown[]> {
    return rows(`select from users where email = '${EMAIL}'`)
  }

  function order(): Promise<string> {
    return placeOrder(app, sizeId, ORDER, buyer)
  }

  function findOrders(): Promise<unknown[]> {
    return rows(
      `select to_jsonb(orders) - 'user_id' as "order", to_jsonb(order_items)
         as line from orders join order_items on order_id = id`,
    )
  }

  function findStock(): Promise<unknown[]> {
    return rows('select id, stock from product_sizes order by id')
  }

  function completeOrder(id: string, as = admin): Promise<unknown> {
    const input = { status: 'COMPLETED' }

    return askAs(app, as, CHANGE_ORDER_STATUS, { id, input })
  }

  test('removes the account and the cookie', async () => {
    const variables = { input: INPUT }

    const response = await postQuery(app, DELETE_ACCOUNT, variables, {
      cookie: buyer,
    })

    expect(await response.json()).toEqual(DELETED)
    expect(response.headers.get('set-cookie')).toContain(
      'swoosh_session=; Max-Age=0',
    )
    expect(await findBuyers()).toEqual([])
  })

  test('ends the sessions of every device', async () => {
    await query(
      `insert into sessions (token_hash, user_id, expires_at)
         select encode(sha256('second'), 'hex'), id, now() + interval '1 day'
         from users where email = '${EMAIL}'`,
    )

    const second = 'swoosh_session=second'

    expect(await me(second)).toEqual({ data: { me: { email: EMAIL } } })

    await remove()

    expect(await me(second)).toMatchObject(UNAUTHORIZED)
    expect(await me()).toMatchObject(UNAUTHORIZED)
  })

  test('refuses the old password and frees the email', async () => {
    await remove()

    expect(await logIn()).toMatchObject(UNAUTHORIZED)

    const again = await registerCustomer(app, EMAIL, PASSWORD)

    expect(await me(again)).toEqual({ data: { me: { email: EMAIL } } })
  })

  test('takes the address and the cart with the account', async () => {
    await askAs(
      app,
      buyer,
      'mutation { updateAddress(input: { city: "Springfield" }) { city } }',
    )
    await addToCart(app, sizeId, 1, buyer)

    await remove()

    expect(await rows('select from addresses')).toEqual([])
    expect(await rows('select from carts')).toEqual([])
  })

  test('leaves the orders, their sums and the stock', async () => {
    const id = await order()

    const orders = await findOrders()
    const stock = await findStock()

    await remove()

    expect(await findOrders()).toEqual(orders)
    expect(await findStock()).toEqual(stock)
    expect(await rows('select user_id from orders')).toEqual([
      { user_id: null },
    ])
    expect(await askAs(app, admin, ADMIN_ORDER, { id })).toMatchObject({
      data: { adminOrder: { id, email: EMAIL } },
    })
  })

  test('shows the old orders to a new account after confirmation', async () => {
    const id = await order()

    await remove()

    const again = await registerCustomer(app, EMAIL, PASSWORD)

    const before = await askAs(app, again, MY_ORDERS, { input: {} })

    await confirmEmail(app, EMAIL)

    const after = await askAs(app, again, MY_ORDERS, { input: {} })

    expect(before).toMatchObject({ data: { myOrders: { total: 0 } } })
    expect(after).toMatchObject({
      data: { myOrders: { total: 1, items: [{ id }] } },
    })
  })

  test.each([
    ['wrong-password', 'INVALID'],
    ['', 'REQUIRED'],
    ['a'.repeat(129), 'TOO_LONG'],
  ])('refuses the password %j', async (currentPassword, code) => {
    expect(await remove(buyer, { currentPassword })).toMatchObject(
      refusal('VALIDATION_FAILED', { currentPassword: code }),
    )
    expect(await me()).toEqual({ data: { me: { email: EMAIL } } })
  })

  test('refuses a guest', async () => {
    expect(await remove('')).toMatchObject(UNAUTHORIZED)
  })

  test('allows 5 calls in 5 minutes', async () => {
    jest.restoreAllMocks()

    const wrong = { currentPassword: 'wrong-password' }

    for (let call = 0; call < 5; call += 1) await remove(buyer, wrong)

    expect(await remove(buyer, wrong)).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } }],
    })
  })

  test('keeps the only administrator', async () => {
    expect(await remove(admin)).toMatchObject(LAST_ADMIN)
    expect(await me(admin)).toEqual({ data: { me: { email: ADMIN_EMAIL } } })
  })

  test('removes an administrator when another one stays', async () => {
    const id = await order()

    await query(`update users set role = 'ADMIN' where email = '${EMAIL}'`)
    await completeOrder(id, buyer)

    expect(await remove()).toEqual(DELETED)
    expect(await askAs(app, admin, ADMIN_ORDER, { id })).toMatchObject({
      data: { adminOrder: { status: 'COMPLETED', statusChangedBy: null } },
    })
  })
})
