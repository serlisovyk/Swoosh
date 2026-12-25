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
import { registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import {
  acceptCaptcha,
  sendWithCaptcha,
} from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import type { QueuedLetter } from '@tests/support/utils/jobs.types'
import { createJobsApp, waitForJob } from '@tests/support/utils/jobs.utils'
import {
  BAD_TOKEN,
  EMAIL,
  NEW_PASSWORD,
  OLD_PASSWORD,
  REQUEST,
  RESET,
  RESET_DONE,
  TOKEN,
} from '@tests/support/utils/password-reset.constants'
import { requestResetLetters } from '@tests/support/utils/password-reset.utils'
import type { StoredToken } from '@tests/support/utils/tokens.types'
import {
  findStoredTokens,
  insertToken as insertStoredToken,
  readLinkToken,
  toHash,
} from '@tests/support/utils/tokens.utils'

const HOUR_SECONDS = 3600

const REQUESTED = { data: { requestPasswordReset: true } }

function readToken(letter: QueuedLetter | undefined): string {
  return readLinkToken(letter, 'reset-password')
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

  function answer(query: string, input: object): Promise<unknown> {
    return sendWithCaptcha(app, query, { input })
  }

  function register(email = EMAIL): Promise<string> {
    return registerCustomer(app, email, OLD_PASSWORD)
  }

  function reset(token = TOKEN, password = NEW_PASSWORD): Promise<unknown> {
    return answer(RESET, { token, password })
  }

  function insertToken(lifetime = '1 hour'): Promise<void> {
    return insertStoredToken(database, {
      email: EMAIL,
      purpose: 'PASSWORD_RESET',
      token: TOKEN,
      lifetime,
    })
  }

  async function findTokens(): Promise<StoredToken[]> {
    const tokens = await findStoredTokens(database)

    return tokens.filter(({ purpose }) => purpose === 'PASSWORD_RESET')
  }

  function requestLetters(email = EMAIL): Promise<QueuedLetter[]> {
    return requestResetLetters(app, email)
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
