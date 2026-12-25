import { setTimeout } from 'node:timers/promises'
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
import { LOGIN } from '@tests/support/utils/account.constants'
import { postLogin, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp, postQuery } from '@tests/support/utils/app.utils'
import { CAPTCHA_HEADERS } from '@tests/support/utils/captcha.constants'
import {
  acceptCaptcha,
  sendWithCaptcha,
} from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'
import type { QueuedLetter } from '@tests/support/utils/jobs.types'
import { createJobsApp } from '@tests/support/utils/jobs.utils'
import {
  BAD_TOKEN,
  EMAIL,
  NEW_PASSWORD,
  OLD_PASSWORD,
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
} from '@tests/support/utils/tokens.utils'

const OTHER_EMAIL = 'other@example.com'

const CHECK_INTERVAL_MS = 20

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

  function ask(
    query: string,
    variables?: object,
    cookie = '',
  ): Promise<Response> {
    const headers = { ...CAPTCHA_HEADERS, cookie }

    return postQuery(app, query, variables, headers)
  }

  function answer(query: string, input: object): Promise<unknown> {
    return sendWithCaptcha(app, query, { input })
  }

  function register(email = EMAIL): Promise<string> {
    return registerCustomer(app, email, OLD_PASSWORD)
  }

  async function isSignedIn(cookie: string): Promise<boolean> {
    const response = await ask('{ me { email } }', undefined, cookie)

    const body = await response.text()

    return body.includes('"email"')
  }

  async function canSignIn(password: string): Promise<boolean> {
    const response = await postLogin(app, EMAIL, password)

    const body = await response.text()

    return body.includes('"login":{')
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

  async function waitForDelayedInsert(): Promise<void> {
    for (;;) {
      const { rowCount } = await database.db.$client.query(
        "select from pg_stat_activity where datname = current_database() and wait_event = 'PgSleep'",
      )

      if (rowCount) return

      await setTimeout(CHECK_INTERVAL_MS)
    }
  }

  test('sets the new password and ends every session of the user', async () => {
    const first = await register()
    const stranger = await register(OTHER_EMAIL)
    const [letter] = await requestLetters()

    const body = await reset(readToken(letter))

    expect(body).toEqual(RESET_DONE)
    expect(await isSignedIn(first)).toBe(false)
    expect(await isSignedIn(stranger)).toBe(true)
    expect(await canSignIn(OLD_PASSWORD)).toBe(false)
    expect(await canSignIn(NEW_PASSWORD)).toBe(true)
  })

  test('ends the session of a login that runs at the same moment', async () => {
    await register()
    await insertToken()
    await database.db.$client.query(`
      create function delay() returns trigger language plpgsql
        as $$ begin perform pg_sleep(1); return new; end $$;
      create trigger delay before insert on sessions
        for each row execute function delay();
    `)

    const login = ask(LOGIN, {
      input: { email: EMAIL, password: OLD_PASSWORD },
    })

    await waitForDelayedInsert()

    const body = await reset()
    const response = await login

    await database.db.$client.query('drop function delay cascade')

    const [cookie = ''] = (response.headers.get('set-cookie') ?? '').split(';')

    expect(body).toEqual(RESET_DONE)
    expect(cookie).toContain('swoosh_session=')
    expect(await isSignedIn(cookie)).toBe(false)
  })

  test('works once', async () => {
    await register()
    await insertToken()
    await reset()

    const body = await reset(TOKEN, 'third-secret')

    expect(body).toMatchObject(BAD_TOKEN)
    expect(await canSignIn(NEW_PASSWORD)).toBe(true)
  })

  test.each([
    ['an expired token', TOKEN, '-1 second'],
    ['a token of no one', 'another-token', '1 hour'],
  ])('refuses %s with the same answer', async (_name, token, lifetime) => {
    await register()
    await insertToken(lifetime)

    const body = await reset(token)

    expect(body).toMatchObject(BAD_TOKEN)
    expect(await canSignIn(OLD_PASSWORD)).toBe(true)
  })

  test('keeps the link alive when the password is too short', async () => {
    await register()
    await insertToken()

    const refused = await reset(TOKEN, '12345')

    expect(refused).toMatchObject({
      errors: [{ extensions: { fields: { password: 'TOO_SHORT' } } }],
    })
    expect(await reset()).toEqual(RESET_DONE)
  })

  test('lets one of two requests at the same moment pass', async () => {
    await register()
    await insertToken()

    const bodies = await Promise.all([reset(), reset()])

    expect(bodies).toContainEqual(RESET_DONE)
    expect(JSON.stringify(bodies)).toContain('"fields":{"token":"INVALID"}')
  })

  test('changes nothing when the sessions cannot be ended', async () => {
    const cookie = await register()
    await insertToken()
    await database.db.$client.query(`
      create function refuse() returns trigger language plpgsql
        as $$ begin raise exception 'refused'; end $$;
      create trigger refuse before delete on sessions
        for each row execute function refuse();
    `)

    const body = await reset()

    await database.db.$client.query('drop function refuse cascade')

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'INTERNAL' } }],
    })
    expect(await isSignedIn(cookie)).toBe(true)
    expect(await canSignIn(OLD_PASSWORD)).toBe(true)
    expect(await findTokens()).toHaveLength(1)
  })
})
