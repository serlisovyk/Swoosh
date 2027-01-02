import type { INestApplicationContext } from '@nestjs/common'
import {
  USER_ROLE,
  UsersService,
  type User,
  type UserRole,
} from '@/modules/identity/users'
import type { PersonSeed, TestAccounts, TestShop } from './test-data.types'

export async function seedAccounts(
  app: INestApplicationContext,
  { admin, managers, customer, reviewer }: TestShop,
  password: string,
): Promise<TestAccounts> {
  const users = app.get(UsersService)

  function createAccount(person: PersonSeed, role: UserRole): Promise<User> {
    const { email, firstName, lastName, phone } = person
    const name = `${firstName} ${lastName}`

    return users.create({ email, password, name, phone }, role)
  }

  const adminAccount = await createAccount(admin, USER_ROLE.ADMIN)

  await createAccount(customer, USER_ROLE.USER)

  for (const manager of managers) {
    await createAccount(manager, USER_ROLE.MANAGER)
  }

  const reviewerAccount = await createAccount(reviewer, USER_ROLE.USER)

  return { admin: adminAccount, reviewer: reviewerAccount }
}
