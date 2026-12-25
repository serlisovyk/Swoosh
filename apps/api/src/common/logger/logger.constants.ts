export const REQUEST_CONTEXT = 'HTTP'

export const UUID_PATTERN = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

export const REDACTED_KEYS = [
  'password',
  'currentPassword',
  'newPassword',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'captchaToken',
  'secret',
  'authorization',
  'cookie',
  'set-cookie',
]

export const REQUEST_LEVEL = {
  LOG: 'log',
  WARN: 'warn',
  ERROR: 'error',
} as const
