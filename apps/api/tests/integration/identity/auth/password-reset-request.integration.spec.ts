import { createHash } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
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
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import { createJobsApp, waitForJob } from '@tests/support/utils/jobs.utils'

const EMAIL = 'buyer@example.com'

const OLD_PASSWORD = 'old-secret'

const NEW_PASSWORD = 'new-secret'

const TOKEN = 'a-token-of-the-letter'

const HOUR_SECONDS = 3600

const CAPTCHA_HEADERS = { 'cf-turnstile-token': 'a-token' }

const REGISTER = `mutation ($input: NewUserInput!) {
  register(input: $input) { email }
}`

const REQUEST = `mutation ($input: RequestPasswordResetInput!) {
  requestPasswordReset(input: $input)
}`

const RESET = `mutation ($input: ResetPasswordInput!) {
  resetPassword(input: $input)
}`

const REQUESTED = { data: { requestPasswordReset: true } }

const RESET_DONE = { data: { resetPassword: true } }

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

function toHash(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

function readToken(letter: Letter | undefined): string {
  const [, token] =
    /localhost:3100\/reset-password\?token=([\w-]+)/.exec(letter?.text ?? '') ??
    []

  if (!token) throw new Error('The letter has no link')

  return token
}

describe('password reset', () => {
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

    await app.close()
  })

  async function ask(
    query: string,
    variables?: object,
    cookie = '',
  ): Promise<Response> {
    const headers = { ...CAPTCHA_HEADERS, cookie }

    return postQuery(app, query, variables, headers)
  }

  async function answer(query: string, input: object): Promise<unknown> {
    const response = await ask(query, { input })

    return response.json()
  }

  async function register(email = EMAIL): Promise<string> {
    const response = await ask(REGISTER, {
      input: { email, password: OLD_PASSWORD },
    })

    const [cookie = ''] = (response.headers.get('set-cookie') ?? '').split(';')

    return cookie
  }

  function reset(token = TOKEN, password = NEW_PASSWORD): Promise<unknown> {
    return answer(RESET, { token, password })
  }

  async function insertToken(lifetime = '1 hour'): Promise<void> {
    await database.db.$client.query(
      `insert into one_time_tokens (user_id, purpose, token_hash, expires_at)
      select id, 'PASSWORD_RESET', $1, now() + $2::interval
      from users where email = $3`,
      [toHash(TOKEN), lifetime, EMAIL],
    )
  }

  async function findTokens(): Promise<StoredToken[]> {
    const { rows } = await database.db.$client.query<StoredToken>(
      `select token_hash as "tokenHash",
        extract(epoch from expires_at - now())::float as "secondsLeft"
      from one_time_tokens where purpose = 'PASSWORD_RESET'`,
    )

    return rows
  }

  async function requestLetters(email = EMAIL): Promise<Letter[]> {
    await database.db.$client.query('delete from pgboss.job')

    await answer(REQUEST, { email })

    await waitForJob(database, 'request-password-reset', 'completed')

    const { rows } = await database.db.$client.query<Letter>(
      `select data->>'to' as "to", data->>'text' as text
      from pgboss.job
      where name = 'send-email' and data->>'subject' like 'Password reset%'`,
    )

    return rows
  }

  test('only queues a job, for a known and an unknown email alike', async () => {
    await database.db.$client.query(
      "insert into users (email, password_hash, role) values ($1, 'hash', 'USER')",
      [EMAIL],
    )
    const add = jest.spyOn(app.get(JobsService), 'add')

    const known = await answer(REQUEST, { email: EMAIL })
    const unknown = await answer(REQUEST, { email: 'nobody@example.com' })

    expect(known).toEqual(REQUESTED)
    expect(unknown).toEqual(REQUESTED)
    expect(add.mock.calls).toEqual([
      ['request-password-reset', { email: EMAIL }],
      ['request-password-reset', { email: 'nobody@example.com' }],
    ])
  })

  test('writes no letter and no token for an unknown email', async () => {
    const letters = await requestLetters('nobody@example.com')

    expect(letters).toEqual([])
    expect(await findTokens()).toEqual([])
  })

  test('sends a link that lives an hour and keeps only its hash', async () => {
    await register()

    const [letter] = await requestLetters(' BUYER@Example.com ')

    const token = readToken(letter)
    const [stored, ...others] = await findTokens()

    expect(letter?.to).toBe(EMAIL)
    expect(others).toEqual([])
    expect(stored?.tokenHash).toBe(toHash(token))
    expect(stored?.secondsLeft).toBeGreaterThan(HOUR_SECONDS - 60)
    expect(stored?.secondsLeft).toBeLessThanOrEqual(HOUR_SECONDS)
  })

  test('cancels the previous link with a new one', async () => {
    await register()
    const [first] = await requestLetters()
    const [second] = await requestLetters()

    const replaced = await reset(readToken(first))
    const latest = await reset(readToken(second))

    expect(replaced).toMatchObject(BAD_TOKEN)
    expect(latest).toEqual(RESET_DONE)
  })

  test('keeps the previous link when the new letter cannot be queued', async () => {
    await register()
    await insertToken()
    await database.db.$client.query(`
      create function refuse() returns trigger language plpgsql
        as $$ begin raise exception 'refused'; end $$;
      create trigger refuse before insert on pgboss.job
        for each row when (new.name = 'send-email')
        execute function refuse();
    `)

    await answer(REQUEST, { email: EMAIL })
    await waitForJob(database, 'request-password-reset', 'retry')

    await database.db.$client.query('drop function refuse cascade')

    const [stored] = await findTokens()

    expect(stored?.tokenHash).toBe(toHash(TOKEN))
  })

  test.each([
    ['request', REQUEST, { email: EMAIL }],
    ['reset', RESET, { token: TOKEN, password: NEW_PASSWORD }],
  ])('takes no %s without a captcha', async (_name, query, input) => {
    const response = await postQuery(app, query, { input })

    expect(await response.json()).toMatchObject({
      errors: [{ extensions: { code: 'CAPTCHA_FAILED' } }],
    })
  })

  test.each([
    ['requests', REQUEST, { email: '' }],
    ['resets', RESET, { token: '', password: '' }],
  ])('allows 5 %s in 5 minutes', async (_name, query, input) => {
    for (let attempt = 0; attempt < 5; attempt += 1) await answer(query, input)

    const body = await answer(query, input)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } }],
    })
  })
})
