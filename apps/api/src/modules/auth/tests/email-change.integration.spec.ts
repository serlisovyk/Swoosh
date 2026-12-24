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
import { askAs, registerCustomer } from '@/tests/utils/account.utils'
import { createTestApp } from '@/tests/utils/app.utils'
import { acceptCaptcha } from '@/tests/utils/captcha.utils'
import { refusal } from '@/tests/utils/cart.utils'
import {
  resetDatabase,
  startInTurnWhileLocked,
} from '@/tests/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@/tests/utils/jobs.utils'
import { acceptEveryCall } from '@/tests/utils/throttler.utils'

const EMAIL = 'buyer@example.com'

const NEW_EMAIL = 'jane@example.com'

const OTHER_EMAIL = 'stranger@example.com'

const PASSWORD = 'old-secret'

const THIRD_EMAIL = 'john@example.com'

const NEW_PASSWORD = 'another-secret'

const WRONG_PASSWORD_VALUE = 'wrong-secret'

const LIFETIME_SECONDS = 3 * 24 * 60 * 60

const INPUT = { email: NEW_EMAIL, currentPassword: PASSWORD }

const REQUEST = `mutation ($input: RequestEmailChangeInput!) {
  requestEmailChange(input: $input)
}`

const CHANGE_PASSWORD = `mutation ($input: ChangePasswordInput!) {
  changePassword(input: $input)
}`

const DELETE_ACCOUNT = `mutation ($input: DeleteAccountInput!) {
  deleteAccount(input: $input)
}`

const REQUESTED = { data: { requestEmailChange: true } }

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

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()

    app = await createTestApp()
    database = app.get(DatabaseService)
  })

  beforeEach(async () => {
    acceptCaptcha()
    acceptEveryCall()

    await query('delete from pgboss.job')
    await query('delete from users')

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
})
