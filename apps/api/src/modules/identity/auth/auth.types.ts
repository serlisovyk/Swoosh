import type { User } from '@/modules/identity/users'
import type { oneTimeTokens, sessions } from './auth.tables'
import type { TOKEN_PURPOSE } from './auth.constants'

export type NewSessionRow = typeof sessions.$inferInsert

export type NewOneTimeTokenRow = typeof oneTimeTokens.$inferInsert

export type TakenOneTimeToken = Pick<
  typeof oneTimeTokens.$inferSelect,
  'userId' | 'newEmail'
>

export type TokenPurpose = (typeof TOKEN_PURPOSE)[keyof typeof TOKEN_PURPOSE]

export interface SignIn {
  user: User
  token: string
}
