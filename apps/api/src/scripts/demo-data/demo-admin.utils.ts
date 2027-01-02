import { USER_ROLE, type UsersService } from '@/modules/identity/users'

export async function requireAdmin(
  users: UsersService,
  email: string,
): Promise<void> {
  const id = await users.findIdByEmail(email)
  const user = id ? await users.findById(id) : undefined

  if (user?.role !== USER_ROLE.ADMIN) {
    throw new Error('DEMO_ADMIN_EMAIL must name an administrator')
  }
}
