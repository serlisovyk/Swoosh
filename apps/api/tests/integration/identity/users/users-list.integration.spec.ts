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
import {
  USER_ROLE,
  UsersService,
  type UserRole,
} from '@/modules/identity/users'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const ADMIN_EMAIL = 'admin@example.com'

const PASSWORD = 'secret123'

const USERS = `query ($input: UsersInput!) {
  users(input: $input) { total items { email } }
}`

function page(total: number, ...emails: string[]): object {
  return {
    data: { users: { total, items: emails.map((email) => ({ email })) } },
  }
}

describe('list of users', () => {
  let app: INestApplication
  let database: DatabaseService
  let cookie: string

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)

    await resetDatabase(database)

    cookie = await registerCustomer(app, ADMIN_EMAIL, PASSWORD)

    await changeRole('ADMIN')
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  async function changeRole(role: string): Promise<void> {
    await database.db.$client.query(
      'update users set role = $1 where email = $2',
      [role, ADMIN_EMAIL],
    )
  }

  async function createUsers(...emails: string[]): Promise<void> {
    for (const email of emails) {
      await app
        .get(UsersService)
        .create({ email, password: PASSWORD }, USER_ROLE.USER)
    }
  }

  async function createNamed(
    email: string,
    name: string,
    role: UserRole = USER_ROLE.USER,
  ): Promise<void> {
    await app
      .get(UsersService)
      .create({ email, name, password: PASSWORD }, role)
  }

  async function createStaffAndCustomer(): Promise<void> {
    const users = app.get(UsersService)

    await users.create(
      { email: 'manager@example.com', password: PASSWORD },
      USER_ROLE.MANAGER,
    )
    await createUsers('customer@example.com')
  }

  function list(input: object = {}, as = cookie): Promise<unknown> {
    return askAs(app, as, USERS, { input })
  }

  test('gives the newest first', async () => {
    await createUsers('first@example.com', 'second@example.com')

    expect(await list()).toEqual(
      page(3, 'second@example.com', 'first@example.com', ADMIN_EMAIL),
    )
  })

  test('gives a page, and an empty one past the end', async () => {
    await createUsers('first@example.com', 'second@example.com')

    expect(await list({ page: 2, pageSize: 2 })).toEqual(page(3, ADMIN_EMAIL))
    expect(await list({ page: 3, pageSize: 2 })).toEqual(page(3))
  })

  test('keeps the order of users created at once on every page', async () => {
    await createUsers('first@example.com', 'second@example.com')

    await database.db.$client.query('update users set created_at = now()')

    const { rows } = await database.db.$client.query<{ email: string }>(
      'select email from users order by id desc',
    )

    for (const [index, { email }] of rows.entries()) {
      const body = await list({ page: index + 1, pageSize: 1 })

      expect(body).toEqual(page(3, email))
    }
  })

  test.each([
    [' A_B ', 'a_b@example.com'],
    ['%', '50%off@example.com'],
    ['_', 'a_b@example.com'],
    ['50%O', '50%off@example.com'],
  ])('finds by the part of the email "%s"', async (search, found) => {
    await createUsers(
      'a_b@example.com',
      'axb@example.com',
      '50%off@example.com',
    )

    expect(await list({ search })).toEqual(page(1, found))
  })

  test.each([
    ['ane ro', 'jane@example.com'],
    ['ROE', 'jane@example.com'],
    ['%', 'john@example.com'],
  ])('finds by the part of the name "%s"', async (search, found) => {
    await createNamed('jane@example.com', 'Jane Roe')
    await createNamed('john@example.com', 'John 100% Doe')

    expect(await list({ search })).toEqual(page(1, found))
  })

  test('keeps the roles together with a search by name', async () => {
    await createNamed('jane@example.com', 'Jane Roe')
    await createNamed('manager@example.com', 'Jane Doe', USER_ROLE.MANAGER)

    expect(await list({ search: 'jane', roles: ['USER'] })).toEqual(
      page(1, 'jane@example.com'),
    )
  })

  test.each(['\\', 'nobody'])('finds no one by "%s"', async (search) => {
    expect(await list({ search })).toEqual(page(0))
  })

  test.each(['', null])('takes the search %j as none', async (search) => {
    expect(await list({ search })).toEqual(page(1, ADMIN_EMAIL))
  })

  test.each([
    [['ADMIN'], [ADMIN_EMAIL]],
    [['MANAGER'], ['manager@example.com']],
    [
      ['ADMIN', 'MANAGER'],
      ['manager@example.com', ADMIN_EMAIL],
    ],
  ])('gives only the accounts with the roles %j', async (roles, emails) => {
    await createStaffAndCustomer()

    expect(await list({ roles })).toEqual(page(emails.length, ...emails))
  })

  test('keeps the roles together with the search and the page', async () => {
    await createStaffAndCustomer()

    const roles = ['ADMIN', 'MANAGER']

    expect(await list({ roles, search: 'manager' })).toEqual(
      page(1, 'manager@example.com'),
    )
    expect(await list({ roles, page: 2, pageSize: 1 })).toEqual(
      page(2, ADMIN_EMAIL),
    )
  })

  test.each([[[]], [null]])('takes the roles %j as none', async (roles) => {
    await createStaffAndCustomer()

    expect(await list({ roles })).toEqual(
      page(3, 'customer@example.com', 'manager@example.com', ADMIN_EMAIL),
    )
  })

  test('refuses a role given twice', async () => {
    expect(await list({ roles: ['ADMIN', 'ADMIN'] })).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { roles: 'INVALID' },
          },
        },
      ],
    })
  })

  test.each([
    [{ pageSize: 101 }, { pageSize: 'INVALID' }],
    [{ page: 0 }, { page: 'INVALID' }],
    [{ search: 'a'.repeat(255) }, { search: 'TOO_LONG' }],
    [{ search: '\u0000' }, { search: 'INVALID' }],
  ])('refuses %j', async (input, fields) => {
    expect(await list(input)).toMatchObject({
      errors: [{ extensions: { code: 'VALIDATION_FAILED', fields } }],
    })
  })

  test.each(['USER', 'MANAGER'])('refuses the role %s', async (role) => {
    await changeRole(role)

    expect(await list()).toMatchObject({
      errors: [{ extensions: { code: 'FORBIDDEN' } }],
    })
  })

  test('refuses a guest', async () => {
    expect(await list({}, '')).toMatchObject({
      errors: [{ extensions: { code: 'UNAUTHORIZED' } }],
    })
  })
})
