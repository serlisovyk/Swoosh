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
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp, waitForJob } from '@tests/support/utils/jobs.utils'

const EMAIL = 'buyer@example.com'

const PASSWORD = 'old-secret'

const TOKEN = 'a-token-of-the-letter'

const LIFETIME_SECONDS = 3 * 24 * 60 * 60

const CONFIRM = `mutation ($input: ConfirmEmailInput!) {
  confirmEmail(input: $input)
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

  function confirm(cookie: string, token = TOKEN): Promise<unknown> {
    return askAs(app, cookie, CONFIRM, { input: { token } })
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
})
