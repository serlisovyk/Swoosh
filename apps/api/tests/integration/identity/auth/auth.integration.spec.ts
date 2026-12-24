import { createHash } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const INPUT = { email: 'buyer@example.com', password: 'secret123' }

const CAPTCHA_HEADERS = { 'cf-turnstile-token': 'a-token' }

const REGISTER = `mutation ($input: NewUserInput!) {
  register(input: $input) { email role }
}`

const LOGIN = `mutation ($input: LoginInput!) {
  login(input: $input) { email }
}`

const REFUSED_SIGN_IN = {
  data: null,
  errors: [
    {
      message: 'Wrong email or password',
      extensions: { code: 'UNAUTHORIZED' },
    },
  ],
}

const MONTH_SECONDS = 2_592_000

interface Answer {
  body: unknown
  cookie: string
}

interface StoredSession {
  tokenHash: string
  secondsLeft: number
}

function toCookiePair(cookie: string): string {
  const [pair = ''] = cookie.split(';')

  return pair
}

describe('accounts and sessions', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  async function ask(
    query: string,
    variables?: object,
    cookie = '',
  ): Promise<Answer> {
    const headers = { ...CAPTCHA_HEADERS, cookie }

    const response = await postQuery(app, query, variables, headers)

    return {
      body: await response.json(),
      cookie: response.headers.get('set-cookie') ?? '',
    }
  }

  function register(input: object = INPUT): Promise<Answer> {
    return ask(REGISTER, { input })
  }

  function login(input: object = INPUT): Promise<Answer> {
    return ask(LOGIN, { input })
  }

  test('registers a customer', async () => {
    const { body } = await register()

    expect(body).toEqual({
      data: { register: { email: INPUT.email, role: 'USER' } },
    })
  })

  test('signs a registered user in with a cookie no script reads', async () => {
    const { cookie } = await register()

    expect(cookie).toMatch(
      /^swoosh_session=[\w-]{43}; Max-Age=2592000; Path=\/; HttpOnly; SameSite=Lax$/,
    )
  })

  test('keeps only the hash of the token, for 30 days', async () => {
    const { cookie } = await register()

    const token = cookie.slice('swoosh_session='.length, cookie.indexOf(';'))

    const { rows } = await database.db.$client.query<StoredSession>(
      `select token_hash as "tokenHash",
        extract(epoch from expires_at - now())::float as "secondsLeft"
      from sessions`,
    )

    const [session] = rows

    expect(rows).toHaveLength(1)
    expect(session?.tokenHash).toBe(
      createHash('sha256').update(token).digest('hex'),
    )
    expect(session?.secondsLeft).toBeGreaterThan(MONTH_SECONDS - 60)
    expect(session?.secondsLeft).toBeLessThanOrEqual(MONTH_SECONDS)
  })

  test('names a taken email as the wrong field', async () => {
    await register()

    const { body, cookie } = await register()

    expect(body).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { email: 'TAKEN' },
          },
        },
      ],
    })
    expect(cookie).toBe('')
  })

  test('registers no one without a captcha', async () => {
    const response = await postQuery(app, REGISTER, { input: INPUT })

    expect(await response.json()).toMatchObject({
      errors: [{ extensions: { code: 'CAPTCHA_FAILED' } }],
    })
  })

  test('allows 5 registrations in 5 minutes', async () => {
    const refused = { ...INPUT, email: 'not-an-email' }

    for (let attempt = 0; attempt < 5; attempt += 1) await register(refused)

    const { body } = await register(refused)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } }],
    })
  })

  test('signs in by email in any case', async () => {
    await register()

    const { body, cookie } = await login({
      ...INPUT,
      email: ' BUYER@Example.com ',
    })

    expect(body).toEqual({ data: { login: { email: INPUT.email } } })
    expect(cookie).toMatch(/^swoosh_session=[\w-]{43};/)
  })

  test.each([
    ['a wrong password', { ...INPUT, password: 'wrong-password' }],
    ['an unknown email', { ...INPUT, email: 'nobody@example.com' }],
  ])('refuses %s with the same answer', async (_name, input) => {
    await register()

    const { body, cookie } = await login(input)

    expect(body).toMatchObject(REFUSED_SIGN_IN)
    expect(cookie).toBe('')
  })

  test('signs no one in without a captcha', async () => {
    const response = await postQuery(app, LOGIN, { input: INPUT })

    expect(await response.json()).toMatchObject({
      errors: [{ extensions: { code: 'CAPTCHA_FAILED' } }],
    })
  })

  test('allows 5 sign-ins a minute', async () => {
    const refused = { ...INPUT, email: '' }

    for (let attempt = 0; attempt < 5; attempt += 1) await login(refused)

    const { body } = await login(refused)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 60 } }],
    })
  })

  test('ends the session at logout, not the other ones', async () => {
    const first = toCookiePair((await register()).cookie)
    const second = toCookiePair((await login()).cookie)

    const logout = await ask('mutation { logout }', undefined, first)

    expect(logout).toEqual({
      body: { data: { logout: true } },
      cookie: 'swoosh_session=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax',
    })

    const afterLogout = await ask('{ me { email } }', undefined, first)
    const otherDevice = await ask('{ me { email } }', undefined, second)

    expect(afterLogout.body).toMatchObject({
      errors: [{ extensions: { code: 'UNAUTHORIZED' } }],
    })
    expect(otherDevice.body).toEqual({ data: { me: { email: INPUT.email } } })
  })

  test('lets a guest log out', async () => {
    const { body } = await ask('mutation { logout }')

    expect(body).toEqual({ data: { logout: true } })
  })
})
