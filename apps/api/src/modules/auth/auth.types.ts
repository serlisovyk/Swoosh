import type { User } from '@/modules/users'
import type { sessions } from './auth.tables'

export type NewSessionRow = typeof sessions.$inferInsert

export interface SignIn {
  user: User
  token: string
}
