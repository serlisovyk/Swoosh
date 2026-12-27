import type { ApiFailure } from '@swoosh/shared'
import type { CurrentUserQuery } from '@/shared/graphql/generated'

export type CurrentUser = CurrentUserQuery['me']

export type StaffAccess = KnownVisitor | UnknownVisitor

export interface KnownVisitor {
  user: CurrentUser
  failure?: never
}

export interface UnknownVisitor {
  user?: never
  failure: ApiFailure
}
