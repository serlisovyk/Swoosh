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
import {
  askAs,
  registerAndDropLetter,
} from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { queryRows } from '@tests/support/utils/database.utils'
import {
  EMAIL,
  INPUT,
  NEW_EMAIL,
  OTHER_EMAIL,
  PASSWORD,
  REQUEST,
  THIRD_EMAIL,
  UNAUTHORIZED,
} from '@tests/support/utils/email-change.constants'
import { createAppOnEmptyDatabase } from '@tests/support/utils/empty-app.utils'
import type { QueuedLetter } from '@tests/support/utils/jobs.types'
import { readQueuedLetters } from '@tests/support/utils/jobs.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'
import type { StoredToken } from '@tests/support/utils/tokens.types'
import {
  findStoredTokens,
  readLinkToken,
  toHash,
} from '@tests/support/utils/tokens.utils'

const LIFETIME_SECONDS = 3 * 24 * 60 * 60

const REQUESTED = { data: { requestEmailChange: true } }

const WRONG_PASSWORD_VALUE = 'wrong-secret'

function readToken(letter: QueuedLetter | undefined): string {
  return readLinkToken(letter, 'confirm-email-change')
}

describe('change of the email', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeAll(async () => {
    app = await createAppOnEmptyDatabase()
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

  function query<T extends object>(text: string): Promise<T[]> {
    return queryRows<T>(database, text)
  }

  function signUp(email: string): Promise<string> {
    return registerAndDropLetter(app, email, PASSWORD)
  }

  function request(input: object = INPUT, as = cookie): Promise<unknown> {
    return askAs(app, as, REQUEST, { input })
  }

  function findLetters(): Promise<QueuedLetter[]> {
    return readQueuedLetters(database)
  }

  async function findTokens(): Promise<StoredToken[]> {
    const tokens = await findStoredTokens(database)

    return tokens.filter(({ purpose }) => purpose === 'EMAIL_CHANGE')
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
  })
})
