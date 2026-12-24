import type { INestApplication } from '@nestjs/common'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from '@jest/globals'
import { verify } from 'argon2'
import { plainToInstance } from 'class-transformer'
import { DatabaseService } from '@/common/database'
import { USER_ROLE } from '@/modules/identity/users/users.constants'
import { NewUserInput } from '@/modules/identity/users/users.input'
import { UsersService } from '@/modules/identity/users/users.service'
import type { users } from '@/modules/identity/users/users.tables'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

const INPUT = { email: 'buyer@example.com', password: 'secret123' }

const TAKEN = { fields: { email: 'TAKEN' } }

type StoredUser = Pick<typeof users.$inferSelect, 'email' | 'passwordHash'>

describe('users', () => {
  let app: INestApplication
  let database: DatabaseService
  let usersService: UsersService

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)
    usersService = app.get(UsersService)
  })

  beforeEach(async () => {
    await resetDatabase(database)
  })

  afterAll(async () => {
    await app.close()
  })

  async function findRows(): Promise<StoredUser[]> {
    const { rows } = await database.db.$client.query<StoredUser>(
      'select email, password_hash as "passwordHash" from users',
    )

    return rows
  }

  test('creates a user and returns no hash of the password', async () => {
    const user = await usersService.create(INPUT, USER_ROLE.USER)

    expect(user).toEqual({
      id: expect.any(String),
      email: INPUT.email,
      name: null,
      phone: null,
      role: 'USER',
      emailConfirmedAt: null,
      createdAt: expect.any(Date),
    })
  })

  test('keeps the role of a manager', async () => {
    const user = await usersService.create(INPUT, USER_ROLE.MANAGER)

    expect(user).toMatchObject({ role: 'MANAGER' })
  })

  test('stores an argon2 hash of the password', async () => {
    await usersService.create(INPUT, USER_ROLE.USER)

    const [row] = await findRows()
    const passwordHash = row?.passwordHash ?? ''

    expect(passwordHash).toMatch(/^\$argon2id\$/)
    expect(await verify(passwordHash, INPUT.password)).toBe(true)
  })

  test('refuses the same email in another case', async () => {
    await usersService.create(INPUT, USER_ROLE.USER)

    const second = plainToInstance(NewUserInput, {
      ...INPUT,
      email: ' BUYER@Example.com ',
    })

    await expect(
      usersService.create(second, USER_ROLE.USER),
    ).rejects.toMatchObject(TAKEN)
    expect(await findRows()).toHaveLength(1)
  })

  test('creates one user when two requests come at once', async () => {
    const results = await Promise.allSettled([
      usersService.create(INPUT, USER_ROLE.USER),
      usersService.create(INPUT, USER_ROLE.USER),
    ])

    expect(results.map(({ status }) => status).toSorted()).toEqual([
      'fulfilled',
      'rejected',
    ])
    expect(results.find(({ status }) => status === 'rejected')).toMatchObject({
      reason: TAKEN,
    })
    expect(await findRows()).toHaveLength(1)
  })

  test('creates the first administrator once', async () => {
    const first = await usersService.createFirstAdmin(INPUT)
    const second = await usersService.createFirstAdmin({
      ...INPUT,
      email: 'other@example.com',
    })

    expect(first).toMatchObject({ email: INPUT.email, role: 'ADMIN' })
    expect(second).toBeUndefined()
    expect(await findRows()).toHaveLength(1)
  })

  test('creates the first administrator beside users', async () => {
    await usersService.create(INPUT, USER_ROLE.USER)

    const admin = await usersService.createFirstAdmin({
      ...INPUT,
      email: 'admin@example.com',
    })

    expect(admin).toMatchObject({ role: 'ADMIN' })
  })

  test('has no field with a password in the GraphQL type', async () => {
    const response = await sendQuery(
      app,
      '{ __type(name: "User") { fields { name } } }',
    )

    expect(JSON.stringify(response)).toContain('"email"')
    expect(JSON.stringify(response)).not.toMatch(/password/i)
  })
})
