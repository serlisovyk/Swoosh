import { registerEnumType } from '@nestjs/graphql'
import type { addresses, users } from './users.tables'
import type { User } from './users.models'
import { USER_ROLE } from './users.constants'

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]

registerEnumType(USER_ROLE, { name: 'UserRole' })

export type NewUserRow = typeof users.$inferInsert

export type NewAddressRow = typeof addresses.$inferInsert

export interface NewAccount {
  email: string
  passwordHash: string
  name: string
  phone: string
  address?: Partial<Omit<NewAddressRow, 'userId'>>
}

export interface UserWithPasswordHash extends User {
  passwordHash: string
}
