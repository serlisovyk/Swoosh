import type { addresses, users } from './users.tables'
import type { User } from './users.models'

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
