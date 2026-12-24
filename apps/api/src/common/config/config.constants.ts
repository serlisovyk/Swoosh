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

export const WHOLE_NUMBER_PATTERN = /^\d+$/

export const MIN_PORT = 1

export const MAX_PORT = 65535

export const URL_PROTOCOLS = ['http:', 'https:']

export const DATABASE_PROTOCOLS = ['postgres:', 'postgresql:']

export const PORT_MESSAGE = `must be a whole number from ${MIN_PORT} to ${MAX_PORT}`

export const TRUST_PROXY_MESSAGE = 'must be a whole number of proxies'

export const STRIPE_SECRET_KEY_PATTERN = /^(sk|rk)_test_./

export const STRIPE_WEBHOOK_SECRET_PATTERN = /^whsec_./

export const BASE_URL_TRAILING_SLASHES_PATTERN = /\/+$/

export const EMPTY_MESSAGE = 'must not be empty'

export const SAME_BUCKET_MESSAGE = 'must be another bucket than S3_BUCKET'

export const URL_MESSAGE = 'must be an http or https address'

export const DATABASE_URL_MESSAGE = 'must be a postgres or postgresql address'

export const EMAIL_ADDRESS_MESSAGE = 'must be an email address'

export const STRIPE_SECRET_KEY_MESSAGE =
  'must be a secret or restricted key of the test mode of Stripe'

export const STRIPE_WEBHOOK_SECRET_MESSAGE =
  'must be the signing secret of a webhook, whsec_...'

export const LOG_LEVEL_MESSAGE = `must be one of: ${LOG_LEVELS.join(', ')}`

export const NODE_ENV_MESSAGE = `must be one of: ${Object.values(NODE_ENV).join(', ')}`
