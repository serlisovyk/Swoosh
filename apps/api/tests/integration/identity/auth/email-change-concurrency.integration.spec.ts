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
import { refusal } from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startInTurnWhileLocked,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'
import { createJobsApp, waitForAllJobs } from '@tests/support/utils/jobs.utils'
import { acceptEveryCall } from '@tests/support/utils/throttler.utils'

const EMAIL = 'buyer@example.com'

const NEW_EMAIL = 'jane@example.com'

const OTHER_EMAIL = 'stranger@example.com'

const PASSWORD = 'old-secret'

const NEW_PASSWORD = 'another-secret'

const CAPTCHA_HEADERS = { 'cf-turnstile-token': 'a-token' }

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

const CONFIRMED = { data: { confirmEmailChange: true } }

const BAD_TOKEN = refusal('VALIDATION_FAILED', { token: 'INVALID' })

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

  describe('the request', () => {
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
