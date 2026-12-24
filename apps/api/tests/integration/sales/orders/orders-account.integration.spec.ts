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
import { registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  addToCart,
  askCart,
  findSizeId,
  refusal,
} from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  ADDRESS,
  COURIER_ORDER,
  CREATE_ORDER,
  FULL_PRICE,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  insertPromoCode,
  selectRows,
  sendOrder,
} from '@tests/support/utils/orders.utils'
import { APPLY_PROMO_CODE } from '@tests/support/utils/promo-codes.constants'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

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
    await query('delete from promo_codes')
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
        email: 'jane@example.com',
        name: 'Jane Doe',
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
    expect(await readOwners()).toEqual([{ email: 'jane@example.com' }])
    expect(await readConfirmationJobs()).toHaveLength(1)
    expect(await selectRows(app, 'select user_id from sessions')).toHaveLength(
      1,
    )
    expect(await logIn('jane@example.com')).toEqual({
      data: { login: { email: 'jane@example.com' } },
    })
  })

  async function readLetters(): Promise<string[]> {
    const { rows } = await database.db.$client.query<{ text: string }>(
      "select data->>'text' as text from pgboss.job where name = 'send-email'",
    )

    return rows.map(({ text }) => text)
  }

  test('sends the letter of an order with its link', async () => {
    const answer = await askOrder({
      ...PICKUP_ORDER,
      comment: 'Call first',
      expectedTotal: FULL_PRICE,
    })

    const [token] = await selectRows(app, 'select access_token from orders')
    const [letter = '', ...rest] = await readLetters()

    expect(answer.body).toMatchObject({ data: { createOrder: {} } })
    expect(rest).toEqual([])
    expect(token).toEqual({ access_token: expect.any(String) })
    expect(letter).toContain('/order?token=')
    expect(letter).toContain('Forum, Green, size 40')
    expect(letter).toContain('Store pickup')
    expect(letter).not.toContain('Jane')
    expect(letter).not.toContain('Call first')
    expect(letter).not.toContain('account')
  })

  test('tells the buyer of a free email that the account is there', async () => {
    await askOrder(ACCOUNT_ORDER)

    expect(await readLetters()).toEqual([
      expect.stringContaining('We created your account'),
    ])
  })

  test('tells the buyer of a taken email to sign in', async () => {
    await registerCustomer(app, 'jane@example.com', PASSWORD)
    await query('delete from pgboss.job')

    await askOrder(ACCOUNT_ORDER)

    expect(await readLetters()).toEqual([
      expect.stringContaining('already has an account'),
    ])
  })

  test('keeps no trace of an order whose letter can not be queued', async () => {
    await insertPromoCode(app, {})

    const { cookie } = await addToCart(app, full, 1)

    await askCart(app, APPLY_PROMO_CODE, { input: { code: 'sale' } }, cookie)
    await query(`alter table pgboss.job add constraint no_letters
      check (name <> 'send-email') not valid`)

    const total = FULL_PRICE - Math.round(FULL_PRICE / 10) + 1000
    const input = { ...ACCOUNT_ORDER, expectedTotal: total }

    const reply = await sendOrder(app, input, cookie)

    await query('alter table pgboss.job drop constraint no_letters')

    expect(reply.body).toMatchObject(refusal('INTERNAL'))
    expect(await selectRows(app, 'select id from orders')).toEqual([])
    expect(await selectRows(app, 'select id from carts')).toHaveLength(1)
    expect(await readUsers()).toEqual([])
    expect(await readConfirmationJobs()).toEqual([])
    expect(await selectRows(app, 'select uses from promo_codes')).toEqual([
      { uses: 0 },
    ])
    expect(
      await selectRows(
        app,
        `select stock from product_sizes where id = '${full}'`,
      ),
    ).toEqual([{ stock: 5 }])
  })

  test('queues no letter when the order can not be saved', async () => {
    await query(`create function refuse_order() returns trigger
      language plpgsql as $$ begin raise 'refused'; end $$`)
    await query(`create constraint trigger refuse_order after insert on orders
      deferrable initially deferred for each row execute function refuse_order()`)

    const answer = await askOrder(ACCOUNT_ORDER)

    await query('drop function refuse_order cascade')

    expect(answer.body).toMatchObject(refusal('INTERNAL'))
    expect(await readLetters()).toEqual([])
    expect(await readConfirmationJobs()).toEqual([])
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
    await registerCustomer(app, 'jane@example.com', 'another123')
    await query('delete from pgboss.job')

    const before = await readUsers()

    const taken = await askOrder(ACCOUNT_ORDER)

    expect(hideOwnFields(taken)).toEqual(hideOwnFields(free))
    expect(taken.headers).toEqual(free.headers)
    expect(await readUsers()).toEqual(before)
    expect(await selectRows(app, 'select user_id from addresses')).toEqual([])
    expect(await readOwners()).toEqual([{ email: null }])
    expect(await readConfirmationJobs()).toEqual([])
    expect(await logIn('jane@example.com')).toMatchObject(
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
      'john@example.com',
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
