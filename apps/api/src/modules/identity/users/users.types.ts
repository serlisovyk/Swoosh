import type { addresses, users } from './users.tables'
import type { User } from './users.models'
import type { UserRole } from './users.enums'

export type NewUserRow = typeof users.$inferInsert

export type NewAddressRow = typeof addresses.$inferInsert

export interface NewAccount {
  email: string
  passwordHash: string
  name: string
  phone: string
  address?: Partial<Omit<NewAddressRow, 'userId'>>
}

export interface UsersFilter {
  search?: string | null | undefined
  roles?: UserRole[] | null | undefined
}

export interface UserWithPasswordHash extends User {
  passwordHash: string
}

export interface RoleChange {
  user: User
  previousRole: UserRole | null
}

export interface NewStaffAccount {
  email: string
  name: string
  role: UserRole
  password: string
}
