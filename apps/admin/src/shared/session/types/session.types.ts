import type { ApiFailure } from '@swoosh/shared'
import type { CurrentUserQuery } from '@/shared/graphql/generated'

export type CurrentUser = CurrentUserQuery['me']

export type StaffAccess = KnownVisitor | GuestVisitor | UnknownVisitor

export interface KnownVisitor {
  user: CurrentUser
  isGuest?: never
  failure?: never
}

export interface GuestVisitor {
  user?: never
  isGuest: true
  failure?: never
}

export interface UnknownVisitor {
  user?: never
  isGuest?: never
  failure: ApiFailure
}

export interface PanelContext {
  isGuest: boolean
  isAdmin: boolean
  role: CurrentUser['role'] | undefined
  userId: string | undefined
}
