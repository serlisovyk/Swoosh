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
import { StaffService } from '@/modules/identity/staff'
import {
  USER_ROLE,
  UsersService,
  type UserRole,
} from '@/modules/identity/users'
import { askAs, registerCustomer } from '@tests/support/utils/account.utils'
import { refusal } from '@tests/support/utils/answers.utils'
import { createTestApp } from '@tests/support/utils/app.utils'
import { acceptCaptcha } from '@tests/support/utils/captcha.utils'
import {
  resetDatabase,
  startWhileUsersAreReadOnly,
} from '@tests/support/utils/database.utils'
import { forgetJournal, readEntries } from '@tests/support/utils/journal.utils'

const PASSWORD = 'secret123'

const CHANGE_ROLE = `mutation ($input: ChangeUserRoleInput!) {
  changeUserRole(input: $input) { email role }
}`

describe('change of a role', () => {
  let app: INestApplication
  let database: DatabaseService
  let usersService: UsersService
  let staffService: StaffService
  let cookie: string
  let adminId: string

  beforeEach(async () => {
    acceptCaptcha()

    app = await createTestApp()
    database = app.get(DatabaseService)
    usersService = app.get(UsersService)
    staffService = app.get(StaffService)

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

    await confirmEmail(id)

    return id
  }

  async function confirmEmail(userId: string): Promise<void> {
    await database.db.$client.query(
      'update users set email_confirmed_at = now() where id = $1',
      [userId],
    )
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

  test('gives a buyer with a confirmed email a role of the staff', async () => {
    const userId = await createUser('buyer@example.com', USER_ROLE.USER)

    expect(await changeRole(userId, 'MANAGER')).toEqual({
      data: {
        changeUserRole: { email: 'buyer@example.com', role: 'MANAGER' },
      },
    })
  })

  test.each(['MANAGER', 'ADMIN'])(
    'gives a buyer with an unconfirmed email no role %s',
    async (role) => {
      await registerCustomer(app, 'buyer@example.com', PASSWORD)

      const buyerId = await usersService.findIdByEmail('buyer@example.com')

      expect(await changeRole(buyerId ?? '', role)).toMatchObject(
        refusal('CONFLICT'),
      )
      expect(await countAdmins()).toBe(1)
      expect(await readEntries(app, cookie)).toEqual([])
    },
  )

  test('moves a member of the staff with an unconfirmed email freely', async () => {
    const { id: managerId } = await usersService.create(
      { email: 'manager@example.com', password: PASSWORD },
      USER_ROLE.MANAGER,
    )

    expect(await changeRole(managerId, 'ADMIN')).toMatchObject({
      data: { changeUserRole: { role: 'ADMIN' } },
    })
    expect(await changeRole(managerId, 'USER')).toMatchObject({
      data: { changeUserRole: { role: 'USER' } },
    })
  })

  test('writes the role before and after to the journal', async () => {
    const userId = await createUser('buyer@example.com', USER_ROLE.USER)

    await forgetJournal(app)
    await changeRole(userId, 'MANAGER')

    expect(await readEntries(app, cookie)).toMatchObject([
      {
        section: 'STAFF',
        action: 'STAFF_ROLE_CHANGED',
        subjectId: userId,
        subjectName: 'buyer@example.com',
        author: { id: adminId, role: 'ADMIN' },
        changes: [{ field: 'ROLE', before: 'USER', after: 'MANAGER' }],
      },
    ])
  })

  test('writes nothing when the role stays', async () => {
    await changeRole(adminId, 'ADMIN')

    expect(await readEntries(app, cookie)).toEqual([])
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

    const author = await usersService.findById(adminId)

    if (!author) throw new Error('No administrator')

    const demote = (userId: string) =>
      staffService.changeRole({ userId, role: USER_ROLE.USER }, author)

    const results = await startWhileUsersAreReadOnly(
      database,
      () => demote(adminId),
      () => demote(secondId),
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
