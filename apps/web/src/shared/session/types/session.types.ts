import type { CurrentUserQuery } from '@/shared/graphql/generated'

export type CurrentUser = CurrentUserQuery['me']

export interface Session {
  user: CurrentUser | undefined
  isLoading: boolean
  isLoggedIn: boolean
  isGuest: boolean
  errorMessage: string | undefined
  retry: () => Promise<void>
}
