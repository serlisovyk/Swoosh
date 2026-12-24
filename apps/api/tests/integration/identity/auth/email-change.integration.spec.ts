import { createHash } from 'node:crypto'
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
import { findSizeId, refusal } from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startInTurnWhileLocked,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@tests/support/utils/jobs.utils'
import {
  FULL_PRICE,
  MY_ORDERS,
  PICKUP_ORDER,
} from '@tests/support/utils/orders.constants'
import {
  createOrderProducts,
  placeOrder,
} from '@tests/support/utils/orders.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const JOB_TIMEOUT_MS = 30000

jest.setTimeout(JOB_TIMEOUT_MS)

const EMAIL = 'buyer@example.com'

const NEW_EMAIL = 'jane@example.com'

const OTHER_EMAIL = 'stranger@example.com'

const PASSWORD = 'old-secret'

const THIRD_EMAIL = 'john@example.com'

const NEW_PASSWORD = 'another-secret'

const WRONG_PASSWORD_VALUE = 'wrong-secret'

const CAPTCHA_HEADERS = { 'cf-turnstile-token': 'a-token' }

const LIFETIME_SECONDS = 3 * 24 * 60 * 60

const INPUT = { email: NEW_EMAIL, currentPassword: PASSWORD }

const REQUEST = `mutation ($input: RequestEmailChangeInput!) {
  requestEmailChange(input: $input)
}`

const CONFIRM = `mutation ($input: ConfirmEmailChangeInput!) {
  confirmEmailChange(input: $input)
}`

const LOGIN = `mutation ($input: LoginInput!) {
  login(input: $input) { email }
}`

const ME = '{ me { email emailConfirmedAt } }'

const REQUEST_RESET = `mutation ($input: RequestPasswordResetInput!) {
  requestPasswordReset(input: $input)
}`

const REQUEST_CONFIRMATION = 'mutation { requestEmailConfirmation }'

const CHANGE_PASSWORD = `mutation ($input: ChangePasswordInput!) {
  changePassword(input: $input)
}`

const DELETE_ACCOUNT = `mutation ($input: DeleteAccountInput!) {
  deleteAccount(input: $input)
}`

const REQUESTED = { data: { requestEmailChange: true } }

const CONFIRMED = { data: { confirmEmailChange: true } }

const TOKEN = 'a-token-of-the-letter'

const BAD_TOKEN = refusal('VALIDATION_FAILED', { token: 'INVALID' })

const TAKEN = refusal('VALIDATION_FAILED', { email: 'TAKEN' })

const UNAUTHORIZED = refusal('UNAUTHORIZED')

const WRONG_PASSWORD = refusal('VALIDATION_FAILED', {
  currentPassword: 'INVALID',
})

interface Letter {
  to: string
  subject: string
  text: string
}

interface StoredToken {
  tokenHash: string
  newEmail: string
  secondsLeft: number
}

function readToken(letter: Letter | undefined): string {
  const [, token] =
    /localhost:3100\/confirm-email-change\?token=([\w-]+)/.exec(
      letter?.text ?? '',
    ) ?? []

  if (!token) throw new Error('The letter has no link')

  return token
}

function toHash(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

describe('change of the email', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string
  let sizeId: string

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await createOrderProducts(app)

    sizeId = await findSizeId(app, 'Green', 40)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from orders')
    await query('delete from carts')
    await query('delete from pgboss.job')
    await query('delete from users')
    await query('update product_sizes set stock = 5')

    cookie = await signUp(EMAIL)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  afterAll(async () => {
    await app.close()
  })

  async function query<T extends object>(text: string): Promise<T[]> {
    const { rows } = await database.db.$client.query<T>(text)

    return rows
  }

  async function signUp(email: string): Promise<string> {
    const session = await registerCustomer(app, email, PASSWORD)

    await waitForAllJobs(database, 'send-email-confirmation')

    await query('delete from pgboss.job')
    await query('delete from one_time_tokens')

    return session
  }

  function request(input: object = INPUT, as = cookie): Promise<unknown> {
    return askAs(app, as, REQUEST, { input })
  }

  function findLetters(): Promise<Letter[]> {
    return query<Letter>(
      `select data->>'to' as "to", data->>'subject' as subject,
        data->>'text' as text
      from pgboss.job where name = 'send-email'`,
    )
  }

  function findTokens(): Promise<StoredToken[]> {
    return query<StoredToken>(
      `select token_hash as "tokenHash", new_email as "newEmail",
        extract(epoch from expires_at - now())::float as "secondsLeft"
      from one_time_tokens where purpose = 'EMAIL_CHANGE'`,
    )
  }

  function findUsers(): Promise<object[]> {
    return query('select email, email_confirmed_at from users')
  }

  async function requestAndReadToken(
    input: object = INPUT,
    as = cookie,
  ): Promise<string> {
    await request(input, as)

    const [letter] = await findLetters()

    await query('delete from pgboss.job')

    return readToken(letter)
  }

  function confirm(token: string, as = cookie): Promise<unknown> {
    return askAs(app, as, CONFIRM, { input: { token } })
  }

  function me(as = cookie): Promise<unknown> {
    return askAs(app, as, ME)
  }

  async function logIn(email: string, password = PASSWORD): Promise<string> {
    const input = { email, password }

    const response = await postQuery(app, LOGIN, { input }, CAPTCHA_HEADERS)

    const [session = ''] = (response.headers.get('set-cookie') ?? '').split(';')

    return session
  }

  async function insertToken(
    purpose: string,
    lifetime = '1 hour',
  ): Promise<void> {
    await database.db.$client.query(
      `insert into one_time_tokens
        (user_id, purpose, token_hash, new_email, expires_at)
      select id, $1, $2, $3, now() + $4::interval from users where email = $5`,
      [purpose, toHash(TOKEN), NEW_EMAIL, lifetime, EMAIL],
    )
  }

  describe('the request', () => {
    test('sends a link for 3 days to the new address', async () => {
      const users = await findUsers()

      const body = await request()

      const [letter, ...otherLetters] = await findLetters()
      const [stored, ...otherTokens] = await findTokens()

      expect(body).toEqual(REQUESTED)
      expect(letter?.to).toBe(NEW_EMAIL)
      expect(otherLetters).toEqual([])
      expect(otherTokens).toEqual([])
      expect(stored?.tokenHash).toBe(toHash(readToken(letter)))
      expect(stored?.newEmail).toBe(NEW_EMAIL)
      expect(stored?.secondsLeft).toBeGreaterThan(LIFETIME_SECONDS - 60)
      expect(stored?.secondsLeft).toBeLessThanOrEqual(LIFETIME_SECONDS)
      expect(await findUsers()).toEqual(users)
    })

    test('keeps the address as it is written at registration', async () => {
      await request({ ...INPUT, email: ' Jane@Example.com ' })

      const [stored] = await findTokens()

      expect(stored?.newEmail).toBe(NEW_EMAIL)
    })

    test('replaces the previous request with its address', async () => {
      await request()

      await request({ ...INPUT, email: THIRD_EMAIL })

      expect(await findTokens()).toMatchObject([{ newEmail: THIRD_EMAIL }])
    })

    test.each([
      [
        'a wrong password',
        { currentPassword: WRONG_PASSWORD_VALUE },
        'INVALID',
      ],
      ['an empty password', { currentPassword: '' }, 'REQUIRED'],
    ])('refuses %s', async (_name, changes, code) => {
      const body = await request({ ...INPUT, ...changes })

      expect(body).toMatchObject(
        refusal('VALIDATION_FAILED', { currentPassword: code }),
      )
      expect(await findTokens()).toEqual([])
      expect(await findLetters()).toEqual([])
    })

    test.each([
      ['the present address', EMAIL.toUpperCase(), 'INVALID'],
      ['the address of another account', OTHER_EMAIL, 'TAKEN'],
      ['what is not an address', 'jane', 'INVALID'],
    ])('refuses %s', async (_name, email, code) => {
      await signUp(OTHER_EMAIL)

      const body = await request({ ...INPUT, email })

      expect(body).toMatchObject(refusal('VALIDATION_FAILED', { email: code }))
      expect(await findTokens()).toEqual([])
      expect(await findLetters()).toEqual([])
    })

    test('refuses a guest', async () => {
      const body = await request(INPUT, '')

      expect(body).toMatchObject(UNAUTHORIZED)
      expect(await findTokens()).toEqual([])
    })

    test('allows 5 requests in 5 minutes', async () => {
      jest.restoreAllMocks()

      const wrong = { ...INPUT, currentPassword: WRONG_PASSWORD_VALUE }

      for (let call = 0; call < 5; call += 1) await request(wrong)

      expect(await request(wrong)).toMatchObject({
        errors: [
          { extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } },
        ],
      })
    })

    test('is refused when the password changes at that moment', async () => {
      const passwords = {
        currentPassword: PASSWORD,
        password: NEW_PASSWORD,
      }

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => askAs(app, cookie, CHANGE_PASSWORD, { input: passwords }),
        () => request(),
      )

      expect(results).toMatchObject([
        { value: { data: { changePassword: true } } },
        { value: WRONG_PASSWORD },
      ])
      expect(await findTokens()).toEqual([])
    })

    test('is refused when the account is deleted at that moment', async () => {
      const input = { currentPassword: PASSWORD }

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => askAs(app, cookie, DELETE_ACCOUNT, { input }),
        () => request(),
      )

      expect(results).toMatchObject([
        { value: { data: { deleteAccount: true } } },
        { value: WRONG_PASSWORD },
      ])
      expect(await findLetters()).toEqual([])
    })
  })

  describe('the confirmation', () => {
    test('changes the email of the account and confirms it', async () => {
      const token = await requestAndReadToken()

      const body = await confirm(token)

      expect(body).toEqual(CONFIRMED)
      expect(await me()).toEqual({
        data: {
          me: { email: NEW_EMAIL, emailConfirmedAt: expect.any(String) },
        },
      })
      expect(await logIn(NEW_EMAIL)).toContain('swoosh_session=')
      expect(await logIn(EMAIL)).toBe('')
      expect(await findTokens()).toEqual([])
    })

    test('ends the other sessions and keeps the present one', async () => {
      const second = await logIn(EMAIL)
      const token = await requestAndReadToken()

      await confirm(token)

      expect(await me(second)).toMatchObject(UNAUTHORIZED)
      expect(await me()).toMatchObject({ data: { me: { email: NEW_EMAIL } } })
    })

    test('tells the old address without a link of its own', async () => {
      const token = await requestAndReadToken()

      await confirm(token)

      const [letter, ...otherLetters] = await findLetters()

      expect(otherLetters).toEqual([])
      expect(letter?.to).toBe(EMAIL)
      expect(letter?.text).toContain('If this was not you')
      expect(letter?.text).not.toContain('token=')
    })

    test.each(['PASSWORD_RESET', 'EMAIL_CONFIRMATION'])(
      'cancels the earlier link of %s',
      async (purpose) => {
        const token = await requestAndReadToken()
        await insertToken(purpose)

        await confirm(token)

        expect(await query('select from one_time_tokens')).toEqual([])
      },
    )

    test('shows the guest orders of the new address only', async () => {
      const oldOrder = { ...PICKUP_ORDER, email: EMAIL }
      const newOrder = { ...PICKUP_ORDER, email: NEW_EMAIL }
      await query('update users set email_confirmed_at = now()')
      await placeOrder(app, sizeId, { ...oldOrder, expectedTotal: FULL_PRICE })
      const id = await placeOrder(app, sizeId, {
        ...newOrder,
        expectedTotal: FULL_PRICE,
      })
      await query('delete from pgboss.job')
      const token = await requestAndReadToken()
      const before = await askAs(app, cookie, MY_ORDERS, { input: {} })

      await confirm(token)

      const after = await askAs(app, cookie, MY_ORDERS, { input: {} })

      expect(before).not.toMatchObject({
        data: { myOrders: { items: [{ id }] } },
      })
      expect(after).toMatchObject({
        data: { myOrders: { total: 1, items: [{ id }] } },
      })
    })

    test.each([
      ['an expired token', 'EMAIL_CHANGE', '-1 second'],
      ['a token of another purpose', 'PASSWORD_RESET', '1 hour'],
    ])('refuses %s', async (_name, purpose, lifetime) => {
      await insertToken(purpose, lifetime)

      const body = await confirm(TOKEN)

      expect(body).toMatchObject(BAD_TOKEN)
      expect(await me()).toMatchObject({ data: { me: { email: EMAIL } } })
    })

    test('refuses a replaced token', async () => {
      const first = await requestAndReadToken()
      await requestAndReadToken({ ...INPUT, email: THIRD_EMAIL })

      const body = await confirm(first)

      expect(body).toMatchObject(BAD_TOKEN)
      expect(await me()).toMatchObject({ data: { me: { email: EMAIL } } })
    })

    test('works once', async () => {
      const token = await requestAndReadToken()
      await confirm(token)

      const body = await confirm(token)

      expect(body).toMatchObject(BAD_TOKEN)
    })

    test('changes nothing for a guest and keeps the link', async () => {
      const token = await requestAndReadToken()

      const body = await confirm(token, '')

      expect(body).toMatchObject(UNAUTHORIZED)
      expect(await confirm(token)).toEqual(CONFIRMED)
    })

    test('changes nothing in another account and keeps the link', async () => {
      const other = await signUp(OTHER_EMAIL)
      const token = await requestAndReadToken()

      const body = await confirm(token, other)

      expect(body).toMatchObject(BAD_TOKEN)
      expect(await me(other)).toMatchObject({
        data: { me: { email: OTHER_EMAIL } },
      })
      expect(await confirm(token)).toEqual(CONFIRMED)
    })

    test('refuses an address taken while the letter was coming', async () => {
      const token = await requestAndReadToken()
      await registerCustomer(app, NEW_EMAIL, PASSWORD)
      await waitForAllJobs(database, 'send-email-confirmation')
      await query('delete from pgboss.job')

      const body = await confirm(token)

      expect(body).toMatchObject(TAKEN)
      expect(await me()).toEqual({
        data: { me: { email: EMAIL, emailConfirmedAt: null } },
      })
      expect(await findLetters()).toEqual([])
    })

    test('allows 5 confirmations in 5 minutes', async () => {
      jest.restoreAllMocks()

      for (let call = 0; call < 5; call += 1) await confirm(TOKEN)

      expect(await confirm(TOKEN)).toMatchObject({
        errors: [
          { extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } },
        ],
      })
    })

    test('gives one address to one of two accounts at once', async () => {
      const other = await signUp(OTHER_EMAIL)
      const token = await requestAndReadToken()
      const otherToken = await requestAndReadToken(INPUT, other)

      const results = await startWhileUsersAreReadOnly(
        database,
        () => confirm(token),
        () => confirm(otherToken, other),
      )

      const bodies = JSON.stringify(results)

      expect(bodies).toContain('"confirmEmailChange":true')
      expect(bodies).toContain('"fields":{"email":"TAKEN"}')
      expect(
        await query(`select from users where email = '${NEW_EMAIL}'`),
      ).toHaveLength(1)
    })

    test('lets one of two uses of a link at once pass', async () => {
      const token = await requestAndReadToken()

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => confirm(token),
        () => confirm(token),
      )

      expect(results).toMatchObject([
        { value: CONFIRMED },
        { value: BAD_TOKEN },
      ])
    })

    test('is refused after a password change from another session', async () => {
      const other = await logIn(EMAIL)
      const passwords = {
        currentPassword: PASSWORD,
        password: NEW_PASSWORD,
      }
      const token = await requestAndReadToken()

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => askAs(app, other, CHANGE_PASSWORD, { input: passwords }),
        () => confirm(token),
      )

      expect(results).toMatchObject([
        { value: { data: { changePassword: true } } },
        { value: UNAUTHORIZED },
      ])
      expect(await me(other)).toMatchObject({ data: { me: { email: EMAIL } } })
    })

    test('refuses a sign-in with the address left at that moment', async () => {
      const token = await requestAndReadToken()
      const input = { email: EMAIL, password: PASSWORD }

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => confirm(token),
        () => postQuery(app, LOGIN, { input }, CAPTCHA_HEADERS),
      )

      expect(results).toMatchObject([
        { value: CONFIRMED },
        { status: 'fulfilled' },
      ])
      expect(await query('select from sessions')).toHaveLength(1)
    })

    test('writes no reset link to the address left at that moment', async () => {
      const token = await requestAndReadToken()
      const input = { email: EMAIL }

      await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => confirm(token),
        () => postQuery(app, REQUEST_RESET, { input }, CAPTCHA_HEADERS),
      )

      await waitForAllJobs(database, 'request-password-reset')

      expect(await query('select from one_time_tokens')).toEqual([])
      expect(await findLetters()).toHaveLength(1)
    })

    test('writes no confirmation link to the address left at that moment', async () => {
      const token = await requestAndReadToken()

      await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => confirm(token),
        () => askAs(app, cookie, REQUEST_CONFIRMATION),
      )

      await waitForAllJobs(database, 'send-email-confirmation')

      expect(await query('select from one_time_tokens')).toEqual([])
      expect(await findLetters()).toHaveLength(1)
    })

    test('finishes before a deletion that comes after it', async () => {
      const input = { currentPassword: PASSWORD }
      const token = await requestAndReadToken()

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => confirm(token),
        () => askAs(app, cookie, DELETE_ACCOUNT, { input }),
      )

      expect(results).toMatchObject([
        { value: CONFIRMED },
        { value: { data: { deleteAccount: true } } },
      ])
    })

    test('finds no account after a deletion that comes first', async () => {
      const input = { currentPassword: PASSWORD }
      const token = await requestAndReadToken()

      const results = await startInTurnWhileLocked<unknown>(
        database,
        'lock table users in share mode',
        () => askAs(app, cookie, DELETE_ACCOUNT, { input }),
        () => confirm(token),
      )

      expect(results).toMatchObject([
        { value: { data: { deleteAccount: true } } },
        { value: UNAUTHORIZED },
      ])
    })
  })
})
