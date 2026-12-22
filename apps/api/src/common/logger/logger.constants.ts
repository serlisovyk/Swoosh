export const REQUEST_CONTEXT = 'HTTP'

export const CIRCULAR_CAUSE = '[Circular]'

export const MIN_CLIENT_ERROR_STATUS = 400

export const MIN_SERVER_ERROR_STATUS = 500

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
