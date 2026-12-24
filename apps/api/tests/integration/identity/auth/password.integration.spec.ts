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
import { UsersService } from '@/modules/identity/users'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const EMAIL = 'buyer@example.com'

const INPUT = { currentPassword: 'secret123', password: 'another-secret' }

const CHANGE_PASSWORD = `mutation ($input: ChangePasswordInput!) {
  changePassword(input: $input)
}`

const CHANGED = { data: { changePassword: true } }

const SIGNED_IN = { data: { me: { email: EMAIL } } }

const UNAUTHORIZED = { errors: [{ extensions: { code: 'UNAUTHORIZED' } }] }

describe('change of the password', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerCustomer(app, EMAIL, INPUT.currentPassword)
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  function changePassword(input: object, as = cookie): Promise<unknown> {
    return askAs(app, as, CHANGE_PASSWORD, { input })
  }

  function me(as = cookie): Promise<unknown> {
    return askAs(app, as, '{ me { email } }')
  }

  async function accepts(password: string): Promise<boolean> {
    const user = await app.get(UsersService).findByPassword(EMAIL, password)

    return user !== undefined
  }

  async function openSecondSession(): Promise<string> {
    const { rows } = await database.db.$client.query<{ id: string }>(
      'select id from users',
    )

    await database.db.$client.query(
      `insert into sessions (token_hash, user_id, expires_at) values
        (encode(sha256('second'), 'hex'), $1, now() + interval '1 day')`,
      [rows[0]?.id],
    )

    return 'swoosh_session=second'
  }

  test('replaces the password', async () => {
    expect(await changePassword(INPUT)).toEqual(CHANGED)
    expect(await accepts(INPUT.password)).toBe(true)
    expect(await accepts(INPUT.currentPassword)).toBe(false)
  })

  test('ends the other sessions and keeps the present one', async () => {
    const second = await openSecondSession()

    expect(await me(second)).toEqual(SIGNED_IN)

    await changePassword(INPUT)

    expect(await me(second)).toMatchObject(UNAUTHORIZED)
    expect(await me()).toEqual(SIGNED_IN)
  })

  test('lets one of two changes at the same moment pass', async () => {
    const second = await openSecondSession()

    const bodies = await Promise.all([
      changePassword(INPUT),
      changePassword({ ...INPUT, password: 'third-secret' }, second),
    ])

    const signedIn = await Promise.all([me(), me(second)])

    expect(bodies).toContainEqual(CHANGED)
    expect(JSON.stringify(bodies)).toContain('"currentPassword":"INVALID"')
    expect(signedIn).toContainEqual(SIGNED_IN)
  })

  test('leaves the sessions of other users', async () => {
    const other = await registerCustomer(app, 'other@example.com', 'secret123')

    await changePassword(INPUT)

    expect(await me(other)).toEqual({
      data: { me: { email: 'other@example.com' } },
    })
  })

  test('changes nothing when a session can not be ended', async () => {
    await openSecondSession()

    await database.db.$client.query(`
      create function refuse() returns trigger language plpgsql
        as $$ begin raise exception 'refused'; end $$;
      create trigger refuse before delete on sessions
        for each row execute function refuse();
    `)

    expect(await changePassword(INPUT)).toMatchObject({
      errors: [{ extensions: { code: 'INTERNAL' } }],
    })
    expect(await accepts(INPUT.currentPassword)).toBe(true)
  })

  test.each([
    [{ currentPassword: 'wrong-password' }, { currentPassword: 'INVALID' }],
    [{ password: '12345' }, { password: 'TOO_SHORT' }],
    [{ password: 'a'.repeat(129) }, { password: 'TOO_LONG' }],
    [{ currentPassword: '' }, { currentPassword: 'REQUIRED' }],
  ])('refuses %j', async (wrong, fields) => {
    const second = await openSecondSession()

    expect(await changePassword({ ...INPUT, ...wrong })).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
    })
    expect(await accepts(INPUT.currentPassword)).toBe(true)
    expect(await me(second)).toEqual(SIGNED_IN)
  })

  test('refuses a guest', async () => {
    expect(await changePassword(INPUT, '')).toMatchObject(UNAUTHORIZED)
  })

  test('allows 5 changes in 5 minutes', async () => {
    const wrong = { ...INPUT, currentPassword: 'wrong-password' }

    for (let attempt = 0; attempt < 5; attempt += 1) await changePassword(wrong)

    expect(await changePassword(wrong)).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 } }],
    })
  })
})
