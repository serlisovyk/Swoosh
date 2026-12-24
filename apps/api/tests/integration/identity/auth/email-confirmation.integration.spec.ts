import { createHash } from 'node:crypto'
import { Logger, type INestApplication } from '@nestjs/common'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import {
  createTestApp,
  postQuery,
  sendQuery,
} from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { refusal } from '@tests/support/utils/cart.utils'
import {
  resetDatabase,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'
import {
  createJobsApp,
  waitForAllJobs,
  waitForJob,
} from '@tests/support/utils/jobs.utils'

const JOB_TIMEOUT_MS = 30000

jest.setTimeout(JOB_TIMEOUT_MS)

const EMAIL = 'buyer@example.com'

const OTHER_EMAIL = 'stranger@example.com'

const PASSWORD = 'old-secret'

const TOKEN = 'a-token-of-the-letter'

const LIFETIME_SECONDS = 3 * 24 * 60 * 60

const CONFIRM = `mutation ($input: ConfirmEmailInput!) {
  confirmEmail(input: $input)
}`

const RESET = `mutation ($input: ResetPasswordInput!) {
  resetPassword(input: $input)
}`

const ME = '{ me { email emailConfirmedAt } }'

const REQUEST = 'mutation { requestEmailConfirmation }'

const REQUESTED = { data: { requestEmailConfirmation: true } }

const CONFIRMED = { data: { confirmEmail: true } }

const BAD_TOKEN = {
  data: null,
  errors: [
    {
      extensions: {
        code: 'VALIDATION_FAILED',
        fields: { token: 'INVALID' },
      },
    },
  ],
}

interface Letter {
  to: string
  text: string
}

interface StoredToken {
  tokenHash: string
  secondsLeft: number
}

function readToken(letter: Letter | undefined): string {
  const [, token] =
    /localhost:3100\/confirm-email\?token=([\w-]+)/.exec(letter?.text ?? '') ??
    []

  if (!token) throw new Error('The letter has no link')

  return token
}

function toHash(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

describe('email confirmation', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    const emptyApp = await createJobsApp()

    await resetDatabase(emptyApp.get(DatabaseService))

    await emptyApp.close()
  })

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await database.db.$client.query('delete from pgboss.job')
    await database.db.$client.query('delete from users')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await database.db.$client.query('delete from pgboss.job')
    await app.close()
  })

  function register(): Promise<string> {
    return registerCustomer(app, EMAIL, PASSWORD)
  }

  async function signUp(email = EMAIL): Promise<string> {
    const cookie = await registerCustomer(app, email, PASSWORD)

    await waitForAllJobs(database, 'send-email-confirmation')

    await database.db.$client.query('delete from pgboss.job')
    await database.db.$client.query('delete from one_time_tokens')

    return cookie
  }

  function confirm(cookie: string, token = TOKEN): Promise<unknown> {
    return askAs(app, cookie, CONFIRM, { input: { token } })
  }

  async function insertToken(
    lifetime = '1 hour',
    purpose = 'EMAIL_CONFIRMATION',
  ): Promise<void> {
    await database.db.$client.query(
      `insert into one_time_tokens (user_id, purpose, token_hash, expires_at)
      select id, $4, $1, now() + $2::interval from users where email = $3`,
      [toHash(TOKEN), lifetime, EMAIL, purpose],
    )
  }

  async function findConfirmationDate(): Promise<Date | null | undefined> {
    const { rows } = await database.db.$client.query<{ date: Date | null }>(
      'select email_confirmed_at as date from users where email = $1',
      [EMAIL],
    )

    return rows[0]?.date
  }

  async function findTokens(): Promise<StoredToken[]> {
    const { rows } = await database.db.$client.query<StoredToken>(
      `select token_hash as "tokenHash",
        extract(epoch from expires_at - now())::float as "secondsLeft"
      from one_time_tokens`,
    )

    return rows
  }

  async function findLetters(): Promise<Letter[]> {
    await waitForJob(database, 'send-email-confirmation', 'completed')

    const { rows } = await database.db.$client.query<Letter>(
      `select data->>'to' as "to", data->>'text' as text
      from pgboss.job where name = 'send-email'`,
    )

    return rows
  }

  async function registerAndReadLetter(): Promise<[string, Letter?]> {
    const cookie = await register()

    const [letter] = await findLetters()

    await database.db.$client.query('delete from pgboss.job')

    return [cookie, letter]
  }

  test('shows a new user an unconfirmed email', async () => {
    const cookie = await register()

    const body = await askAs(app, cookie, ME)

    expect(body).toEqual({
      data: { me: { email: EMAIL, emailConfirmedAt: null } },
    })
  })

  test('confirms the email of the signed-in user by the link', async () => {
    const cookie = await signUp()
    await insertToken()

    const response = await postQuery(
      app,
      CONFIRM,
      { input: { token: TOKEN } },
      { cookie },
    )

    expect(await response.json()).toEqual(CONFIRMED)
    expect(response.headers.get('set-cookie')).toBeNull()
    expect(await findConfirmationDate()).toBeInstanceOf(Date)
  })

  test('confirms nothing for a guest and keeps the link', async () => {
    const cookie = await signUp()
    await insertToken()

    const body = await confirm('')

    expect(body).toMatchObject(refusal('UNAUTHORIZED'))
    expect(await findConfirmationDate()).toBeNull()
    expect(await confirm(cookie)).toEqual(CONFIRMED)
  })

  test('confirms nothing in another account and keeps the link', async () => {
    const cookie = await signUp()
    const otherCookie = await signUp(OTHER_EMAIL)
    await insertToken()

    const body = await confirm(otherCookie)

    expect(body).toMatchObject(BAD_TOKEN)
    expect(await findConfirmationDate()).toBeNull()
    expect(await askAs(app, otherCookie, ME)).toEqual({
      data: { me: { email: OTHER_EMAIL, emailConfirmedAt: null } },
    })
    expect(await confirm(cookie)).toEqual(CONFIRMED)
  })

  test('works once', async () => {
    const cookie = await signUp()
    await insertToken()
    await confirm(cookie)
    const date = await findConfirmationDate()

    const body = await confirm(cookie)

    expect(body).toMatchObject(BAD_TOKEN)
    expect(await findConfirmationDate()).toEqual(date)
  })

  test.each([
    ['an expired token', TOKEN, '-1 second', 'EMAIL_CONFIRMATION'],
    ['a token of no one', 'another-token', '1 hour', 'EMAIL_CONFIRMATION'],
    ['a token of a password reset', TOKEN, '1 hour', 'PASSWORD_RESET'],
  ])('refuses %s with the same answer', async (_name, token, ...stored) => {
    const cookie = await signUp()
    await insertToken(...stored)

    const body = await confirm(cookie, token)

    expect(body).toMatchObject(BAD_TOKEN)
    expect(await findConfirmationDate()).toBeNull()
  })

  test('resets no password with a confirmation token', async () => {
    const cookie = await signUp()
    await insertToken()

    const response = await postQuery(
      app,
      RESET,
      { input: { token: TOKEN, password: 'new-secret' } },
      { 'cf-turnstile-token': 'a-token' },
    )

    const body = await response.json()

    expect(body).toMatchObject(BAD_TOKEN)
    expect(await confirm(cookie)).toEqual(CONFIRMED)
  })

  test('lets one of two requests at the same moment pass', async () => {
    const cookie = await signUp()
    await insertToken()

    const results = await startWhileUsersAreReadOnly(
      database,
      () => confirm(cookie),
      () => confirm(cookie),
    )

    const bodies = results.map(
      (result) => result.status === 'fulfilled' && result.value,
    )

    expect(bodies).toContainEqual(CONFIRMED)
    expect(JSON.stringify(bodies)).toContain('"fields":{"token":"INVALID"}')
  })

  test('lets an unconfirmed user sign in and use the account', async () => {
    await register()

    const login = await postQuery(
      app,
      'mutation ($input: LoginInput!) { login(input: $input) { email } }',
      { input: { email: EMAIL, password: PASSWORD } },
      { 'cf-turnstile-token': 'a-token' },
    )

    const [cookie = ''] = (login.headers.get('set-cookie') ?? '').split(';')

    const body = await askAs(
      app,
      cookie,
      `mutation {
        updateProfile(input: { name: "Jane" }) { name emailConfirmedAt }
        updateAddress(input: { city: "Springfield" }) { city }
        changePassword(
          input: { currentPassword: "${PASSWORD}", password: "new-secret" }
        )
      }`,
    )

    expect(body).toEqual({
      data: {
        updateProfile: { name: 'Jane', emailConfirmedAt: null },
        updateAddress: { city: 'Springfield' },
        changePassword: true,
      },
    })
  })

  test('sends a new user a link for 3 days and keeps only its hash', async () => {
    await register()

    const [letter, ...otherLetters] = await findLetters()

    const [stored, ...otherTokens] = await findTokens()

    expect(letter?.to).toBe(EMAIL)
    expect(otherLetters).toEqual([])
    expect(otherTokens).toEqual([])
    expect(stored?.tokenHash).toBe(toHash(readToken(letter)))
    expect(stored?.secondsLeft).toBeGreaterThan(LIFETIME_SECONDS - 60)
    expect(stored?.secondsLeft).toBeLessThanOrEqual(LIFETIME_SECONDS)
  })

  test('confirms the email by the link of the letter', async () => {
    const cookie = await register()
    const [letter] = await findLetters()

    const body = await confirm(cookie, readToken(letter))

    expect(body).toEqual(CONFIRMED)
    expect(await askAs(app, cookie, ME)).toEqual({
      data: { me: { email: EMAIL, emailConfirmedAt: expect.any(String) } },
    })
  })

  test('registers a user whose letter cannot be queued, and logs it', async () => {
    const error = new Error('the queue is down')
    jest.spyOn(app.get(JobsService), 'add').mockRejectedValue(error)
    const log = jest.spyOn(Logger.prototype, 'error')

    const cookie = await register()

    expect(await askAs(app, cookie, ME)).toEqual({
      data: { me: { email: EMAIL, emailConfirmedAt: null } },
    })
    expect(log).toHaveBeenCalledWith(
      'The confirmation letter was not queued',
      error,
    )
  })

  test('sends the letter again and cancels the previous link', async () => {
    const [cookie, first] = await registerAndReadLetter()

    const body = await askAs(app, cookie, REQUEST)

    const [second] = await findLetters()

    expect(body).toEqual(REQUESTED)
    expect(second?.to).toBe(EMAIL)
    expect(await confirm(cookie, readToken(first))).toMatchObject(BAD_TOKEN)
    expect(await confirm(cookie, readToken(second))).toEqual(CONFIRMED)
  })

  test('sends nothing when the email is already confirmed', async () => {
    const [cookie, letter] = await registerAndReadLetter()
    await confirm(cookie, readToken(letter))
    const date = await findConfirmationDate()

    const body = await askAs(app, cookie, REQUEST)

    expect(body).toEqual(REQUESTED)
    expect(await findLetters()).toEqual([])
    expect(await findTokens()).toEqual([])
    expect(await findConfirmationDate()).toEqual(date)
  })

  test('keeps the previous link when the new letter cannot be queued', async () => {
    const [cookie, first] = await registerAndReadLetter()
    await database.db.$client.query(`
      create function refuse() returns trigger language plpgsql
        as $$ begin raise exception 'refused'; end $$;
      create trigger refuse before insert on pgboss.job
        for each row when (new.name = 'send-email')
        execute function refuse();
    `)

    await askAs(app, cookie, REQUEST)
    await waitForJob(database, 'send-email-confirmation', 'retry')

    await database.db.$client.query('drop function refuse cascade')

    expect(await confirm(cookie, readToken(first))).toEqual(CONFIRMED)
  })

  test('sends no letter for a guest', async () => {
    const body = await sendQuery(app, REQUEST)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'UNAUTHORIZED' } }],
    })
  })

  test('allows 5 letters in 5 minutes', async () => {
    const cookie = await register()

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await askAs(app, cookie, REQUEST)
    }

    const body = await askAs(app, cookie, REQUEST)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } }],
    })
  })

  test('allows 5 confirmations in 5 minutes', async () => {
    const cookie = await signUp()

    for (let attempt = 0; attempt < 5; attempt += 1) await confirm(cookie)

    const body = await confirm(cookie)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } }],
    })
  })
})
