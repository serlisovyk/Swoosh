import type { Session } from '@/shared/session/types'

export const JANE = {
  __typename: 'User',
  id: 'jane',
  name: 'Jane Doe',
  email: 'jane@example.com',
  phone: '12025550123',
  emailConfirmedAt: '2026-01-01T00:00:00.000Z',
} as const

export const JANE_ANSWER = { data: { me: JANE } }

export const REFUSED_ANSWER = {
  errors: [{ message: 'Unauthorized', extensions: { code: 'UNAUTHORIZED' } }],
}

export const LOADING: Session = {
  user: undefined,
  isLoading: true,
  isLoggedIn: false,
  isGuest: false,
  errorMessage: undefined,
  retry: () => Promise.resolve(),
}

export const GUEST: Session = { ...LOADING, isLoading: false, isGuest: true }

export const LOGGED_IN: Session = {
  ...LOADING,
  user: JANE,
  isLoading: false,
  isLoggedIn: true,
}

export const UNAVAILABLE: Session = {
  ...LOADING,
  isLoading: false,
  errorMessage: 'The shop cannot be reached.',
}
