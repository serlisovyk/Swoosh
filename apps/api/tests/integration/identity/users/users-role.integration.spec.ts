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
import { USER_ROLE } from '@/modules/identity/users/users.constants'
import { UsersService } from '@/modules/identity/users/users.service'
import type { UserRole } from '@/modules/identity/users/users.types'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  resetDatabase,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'

const PASSWORD = 'secret123'

const CHANGE_ROLE = `mutation ($input: ChangeUserRoleInput!) {
  changeUserRole(input: $input) { email role }
}`

function refusal(code: string): object {
  return { data: null, errors: [{ extensions: { code } }] }
}

describe('change of a role', () => {
  let app: INestApplication
  let database: DatabaseService
  let usersService: UsersService
  let cookie: string
  let adminId: string

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)
    usersService = app.get(UsersService)

    await resetDatabase(database)

    cookie = await registerCustomer(app, 'admin@example.com', PASSWORD)

    const { rows } = await database.db.$client.query<{ id: string }>(
      "update users set role = 'ADMIN' returning id",
    )

    adminId = rows[0]?.id ?? ''
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await app.close()
  })

  async function createUser(email: string, role: UserRole): Promise<string> {
    const input = { email, password: PASSWORD }

    const { id } = await usersService.create(input, role)

    return id
  }

  function changeRole(
    userId: string,
    role: string,
    as = cookie,
  ): Promise<unknown> {
    return askAs(app, as, CHANGE_ROLE, { input: { userId, role } })
  }

  async function countAdmins(): Promise<number> {
    const { rows } = await database.db.$client.query(
      "select from users where role = 'ADMIN'",
    )

    return rows.length
  }

  test('gives a user a role', async () => {
    const userId = await createUser('buyer@example.com', USER_ROLE.USER)

    expect(await changeRole(userId, 'MANAGER')).toEqual({
      data: {
        changeUserRole: { email: 'buyer@example.com', role: 'MANAGER' },
      },
    })
  })

  test('lets an administrator step down when another one stays', async () => {
    await createUser('second@example.com', USER_ROLE.ADMIN)

    expect(await changeRole(adminId, 'USER')).toMatchObject({
      data: { changeUserRole: { role: 'USER' } },
    })
    expect(await changeRole(adminId, 'ADMIN')).toMatchObject(
      refusal('FORBIDDEN'),
    )
  })

  test.each([
    ['as it is', (id: string) => id],
    ['in upper case', (id: string) => id.toUpperCase()],
  ])('keeps the last administrator, the id %s', async (_name, toSent) => {
    await createUser('manager@example.com', USER_ROLE.MANAGER)

    expect(await changeRole(toSent(adminId), 'MANAGER')).toMatchObject(
      refusal('CONFLICT'),
    )
    expect(await countAdmins()).toBe(1)
  })

  test('lets the last administrator keep the role', async () => {
    expect(await changeRole(adminId, 'ADMIN')).toMatchObject({
      data: { changeUserRole: { role: 'ADMIN' } },
    })
  })

  test('keeps one of two administrators who demote each other at once', async () => {
    const secondId = await createUser('second@example.com', USER_ROLE.ADMIN)

    const results = await startWhileUsersAreReadOnly(
      database,
      () => usersService.changeRole({ userId: adminId, role: USER_ROLE.USER }),
      () => usersService.changeRole({ userId: secondId, role: USER_ROLE.USER }),
    )

    expect(results.map(({ status }) => status).toSorted()).toEqual([
      'fulfilled',
      'rejected',
    ])
    expect(results.find(({ status }) => status === 'rejected')).toMatchObject({
      reason: { status: 409 },
    })
    expect(await countAdmins()).toBe(1)
  })

  test('answers that an unknown user is not found', async () => {
    const unknownId = '00000000-0000-4000-8000-000000000000'

    expect(await changeRole(unknownId, 'MANAGER')).toMatchObject(
      refusal('NOT_FOUND'),
    )
  })

  test('refuses an id that is not one', async () => {
    expect(await changeRole('me', 'MANAGER')).toMatchObject({
      errors: [
        {
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { userId: 'INVALID' },
          },
        },
      ],
    })
  })

  test.each(['USER', 'MANAGER'])('refuses the role %s', async (role) => {
    await database.db.$client.query('update users set role = $1', [role])

    expect(await changeRole(adminId, 'ADMIN')).toMatchObject(
      refusal('FORBIDDEN'),
    )
  })

  test('refuses a guest', async () => {
    expect(await changeRole(adminId, 'USER', '')).toMatchObject(
      refusal('UNAUTHORIZED'),
    )
  })
})
