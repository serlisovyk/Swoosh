import type { INestApplicationContext } from '@nestjs/common'
import {
  NewUserInput,
  USER_ROLE,
  UsersService,
  type User,
  type UserRole,
} from '@/modules/identity/users'
import { createToken } from '@/shared/utils'
import { toInput } from './seed.utils'
import type { TestAccounts, TestShop, PersonSeed } from './test-data.types'

async function createAccount(
  users: UsersService,
  { email, firstName, lastName, phone }: PersonSeed,
  role: UserRole,
  password: string,
): Promise<void> {
  const name = `${firstName} ${lastName}`
  const input = await toInput(NewUserInput, { email, password, name, phone })

  await users.create(input, role)
}

async function findAccount(
  users: UsersService,
  { email }: PersonSeed,
): Promise<User | undefined> {
  const id = await users.findIdByEmail(email)

  if (!id) return

  return users.findById(id)
}

async function ensureAccount(
  users: UsersService,
  person: PersonSeed,
  role: UserRole,
  password: string | undefined,
): Promise<User> {
  const account = await findAccount(users, person)

  if (account) return account

  if (!password) {
    throw new Error('Set TEST_PASSWORD, from 6 to 128 characters')
  }

  await createAccount(users, person, role, password)

  return ensureAccount(users, person, role, password)
}

export async function seedAccounts(
  app: INestApplicationContext,
  { admin, customer, managers = [], reviewers }: TestShop,
  password: string | undefined,
): Promise<TestAccounts> {
  const users = app.get(UsersService)

  const adminAccount = await ensureAccount(
    users,
    admin,
    USER_ROLE.ADMIN,
    password,
  )
  const customerAccount = await ensureAccount(
    users,
    customer,
    USER_ROLE.USER,
    password,
  )

  for (const manager of managers) {
    await ensureAccount(users, manager, USER_ROLE.MANAGER, password)
  }

  const reviewerAccounts: User[] = []

  for (const reviewer of reviewers) {
    const account = await ensureAccount(
      users,
      reviewer,
      USER_ROLE.USER,
      createToken(),
    )

    reviewerAccounts.push(account)
  }

  return {
    admin: adminAccount,
    customer: customerAccount,
    reviewers: reviewerAccounts,
  }
}
