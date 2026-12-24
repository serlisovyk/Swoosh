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
import { registerCustomer } from '@/tests/utils/account.utils'
import { createTestApp, postQuery } from '@/tests/utils/app.utils'
import { acceptCaptcha } from '@/tests/utils/captcha.utils'
import { addToCart, findSizeId, refusal } from '@/tests/utils/cart.utils'
import {
  resetDatabase,
  startWhileUsersAreReadOnly,
} from '@/tests/utils/database.utils'
import { createJobsApp } from '@/tests/utils/jobs.utils'
import {
  ADDRESS,
  COURIER_ORDER,
  CREATE_ORDER,
  FULL_PRICE,
  PICKUP_ORDER,
} from '@/tests/utils/orders.constants'
import {
  createOrderProducts,
  selectRows,
  sendOrder,
} from '@/tests/utils/orders.utils'
import { acceptEveryCall } from '@/tests/utils/throttler.utils'

const PASSWORD = 'secret123'

const VOLATILE_HEADERS = ['date', 'etag', 'x-request-id']

const ACCOUNT_ORDER = {
  ...COURIER_ORDER,
  password: PASSWORD,
  expectedTotal: FULL_PRICE + 1000,
}

const LOGIN = `mutation ($input: LoginInput!) { login(input: $input) { email } }`

interface Answer {
  body: unknown
  headers: [string, string][]
}

function hideOwnFields({ body }: Answer): unknown {
  return JSON.parse(JSON.stringify(body), (key, value: unknown) =>
    ['id', 'number', 'createdAt'].includes(key) ? null : value,
  )
}

describe('an account opened with an order', () => {
  let app: INestApplication
  let database: DatabaseService
  let full: string
  let other: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    full = await findSizeId(app, 'Green', 40)
    other = await findSizeId(app, 'Green', 41)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from pgboss.job')
    await query("delete from users where email <> 'admin@example.com'")
    await query('update product_sizes set stock = 5')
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

  async function askOrder(input: object): Promise<Answer> {
    const { cookie } = await addToCart(app, full, 1)

    const variables = { input: { requestId: crypto.randomUUID(), ...input } }
    const headers = { cookie, 'cf-turnstile-token': 'a-token' }

    const response = await postQuery(app, CREATE_ORDER, variables, headers)

    const kept = [...response.headers].filter(
      ([name]) => !VOLATILE_HEADERS.includes(name),
    )

    return { body: await response.json(), headers: kept }
  }

  function readUsers(): Promise<unknown[]> {
    return selectRows(
      app,
      `select email, name, phone, role, password_hash from users
       where email <> 'admin@example.com'`,
    )
  }

  function readOwners(): Promise<unknown[]> {
    return selectRows(
      app,
      'select users.email from orders left join users on users.id = user_id',
    )
  }

  function readConfirmationJobs(): Promise<unknown[]> {
    return selectRows(
      app,
      "select id from pgboss.job where name = 'send-email-confirmation'",
    )
  }

  async function logIn(email: string): Promise<unknown> {
    const input = { email, password: PASSWORD }

    const response = await postQuery(
      app,
      LOGIN,
      { input },
      { 'cf-turnstile-token': 'a-token' },
    )

    return response.json()
  }

  test('creates the account of a free email and signs nobody in', async () => {
    const answer = await askOrder(ACCOUNT_ORDER)

    expect(answer.body).toMatchObject({ data: { createOrder: {} } })
    expect(answer.headers.map(([name]) => name)).not.toContain('set-cookie')
    expect(await readUsers()).toEqual([
      expect.objectContaining({
        email: 'ivan@example.com',
        name: 'Иван Петров',
        phone: '12025550123',
        role: 'USER',
      }),
    ])
    expect(
      await selectRows(
        app,
        'select region, city, street, postal_code, house from addresses',
      ),
    ).toEqual([
      {
        region: ADDRESS.region,
        city: ADDRESS.city,
        street: ADDRESS.street,
        postal_code: ADDRESS.postalCode,
        house: ADDRESS.house,
      },
    ])
    expect(await readOwners()).toEqual([{ email: 'ivan@example.com' }])
    expect(await readConfirmationJobs()).toHaveLength(1)
    expect(await selectRows(app, 'select user_id from sessions')).toHaveLength(
      1,
    )
    expect(await logIn('ivan@example.com')).toEqual({
      data: { login: { email: 'ivan@example.com' } },
    })
  })

  test('keeps no address for a pickup', async () => {
    await askOrder({
      ...PICKUP_ORDER,
      password: PASSWORD,
      expectedTotal: FULL_PRICE,
    })

    expect(await readUsers()).toHaveLength(1)
    expect(await selectRows(app, 'select user_id from addresses')).toEqual([])
  })

  test('answers a taken email like a free one and changes nothing', async () => {
    const free = await askOrder(ACCOUNT_ORDER)

    await query('delete from orders')
    await query("delete from users where email <> 'admin@example.com'")
    await registerCustomer(app, 'ivan@example.com', 'another123')
    await query('delete from pgboss.job')

    const before = await readUsers()

    const taken = await askOrder(ACCOUNT_ORDER)

    expect(hideOwnFields(taken)).toEqual(hideOwnFields(free))
    expect(taken.headers).toEqual(free.headers)
    expect(await readUsers()).toEqual(before)
    expect(await selectRows(app, 'select user_id from addresses')).toEqual([])
    expect(await readOwners()).toEqual([{ email: null }])
    expect(await readConfirmationJobs()).toEqual([])
    expect(await logIn('ivan@example.com')).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
  })

  test('opens one account for two orders with one email at once', async () => {
    const first = await addToCart(app, full, 1)
    const second = await addToCart(app, other, 1)

    const input = {
      ...PICKUP_ORDER,
      password: PASSWORD,
      expectedTotal: FULL_PRICE,
    }

    const results = await startWhileUsersAreReadOnly(
      database,
      () => sendOrder(app, input, first.cookie),
      () => sendOrder(app, input, second.cookie),
    )

    expect(results).toEqual([
      expect.objectContaining({ status: 'fulfilled' }),
      expect.objectContaining({ status: 'fulfilled' }),
    ])
    expect(await selectRows(app, 'select id from orders')).toHaveLength(2)
    expect(
      await selectRows(app, 'select id from orders where user_id is null'),
    ).toHaveLength(1)
    expect(await readUsers()).toHaveLength(1)
  })

  test.each([
    ['a short password', '', { password: '12345' }, { password: 'TOO_SHORT' }],
    [
      'a long password',
      '',
      { password: 'a'.repeat(129) },
      { password: 'TOO_LONG' },
    ],
    [
      'a password of a signed in user',
      'olga@example.com',
      {},
      { password: 'INVALID' },
    ],
  ])('refuses %s', async (_, email, changes, fields) => {
    const session = email
      ? await registerCustomer(app, email, PASSWORD)
      : undefined

    const reply = await sendOrder(
      app,
      { ...ACCOUNT_ORDER, ...changes },
      session,
    )

    expect(reply.body).toMatchObject(refusal('VALIDATION_FAILED', fields))
  })
})
