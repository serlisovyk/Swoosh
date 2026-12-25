export const EMPTY_MESSAGE = 'must not be empty'

export const URL_MESSAGE = 'must be an http or https address'

export const WHOLE_NUMBER_PATTERN = /^\d+$/

export const MIN_PORT = 1

export const MAX_PORT = 65535

export const PORT_MESSAGE = `must be a whole number from ${MIN_PORT} to ${MAX_PORT}`

export const STRIPE_SECRET_KEY_PATTERN = /^(sk|rk)_test_./

export const STRIPE_WEBHOOK_SECRET_PATTERN = /^whsec_./

export const BASE_URL_TRAILING_SLASHES_PATTERN = /\/+$/

export const NODE_ENV = {
  DEVELOPMENT: 'development',
  TEST: 'test',
  PRODUCTION: 'production',
} as const

export const LOG_LEVELS = [
  'silent',
  'fatal',
  'error',
  'warn',
  'log',
  'debug',
  'verbose',
] as const

export const URL_PROTOCOLS = ['http:', 'https:']

export const DATABASE_PROTOCOLS = ['postgres:', 'postgresql:']
