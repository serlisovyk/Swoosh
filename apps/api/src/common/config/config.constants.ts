export const NODE_ENV = {
  DEVELOPMENT: 'development',
  TEST: 'test',
  PRODUCTION: 'production',
} as const

export const PORT_PATTERN = /^\d+$/

export const MIN_PORT = 1

export const MAX_PORT = 65535

export const URL_PROTOCOLS = ['http:', 'https:']

export const PORT_MESSAGE = `must be a whole number from ${MIN_PORT} to ${MAX_PORT}`

export const URL_MESSAGE = 'must be an http or https address'

export const NODE_ENV_MESSAGE = `must be one of: ${Object.values(NODE_ENV).join(', ')}`
