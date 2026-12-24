import { minutes } from '@nestjs/throttler'
import { FIELD_ERROR_CODE } from '@swoosh/shared'

export const SESSION_COOKIE_NAME = 'swoosh_session'

export const SESSION_LIFETIME_SECONDS = 30 * 24 * 60 * 60

export const EXPIRED_SESSIONS_JOB = 'remove-expired-sessions'

export const EXPIRED_CLEANUP_CRON = '0 3 * * *'

export const EXPIRED_TOKENS_JOB = 'remove-expired-tokens'

export const WRONG_CREDENTIALS_MESSAGE = 'Wrong email or password'

export const WRONG_CURRENT_PASSWORD = {
  currentPassword: FIELD_ERROR_CODE.INVALID,
}

export const LOGIN_LIMIT = { limit: 5, ttl: minutes(1) }

export const REGISTER_LIMIT = { limit: 5, ttl: minutes(5) }

export const CHANGE_PASSWORD_LIMIT = { limit: 5, ttl: minutes(5) }

export const TOKEN_PURPOSE = {
  PASSWORD_RESET: 'PASSWORD_RESET',
  EMAIL_CONFIRMATION: 'EMAIL_CONFIRMATION',
  EMAIL_CHANGE: 'EMAIL_CHANGE',
} as const

export const TOKEN_MAX_LENGTH = 64

export const PASSWORD_RESET_JOB = 'request-password-reset'

export const PASSWORD_RESET_LIFETIME_SECONDS = 60 * 60

export const PASSWORD_RESET_LIMIT = { limit: 5, ttl: minutes(5) }

export const EMAIL_CONFIRMATION_JOB = 'send-email-confirmation'

export const EMAIL_CONFIRMATION_LIFETIME_SECONDS = 3 * 24 * 60 * 60

export const EMAIL_CONFIRMATION_LIMIT = { limit: 5, ttl: minutes(5) }

export const EMAIL_CHANGE_LIFETIME_SECONDS = 3 * 24 * 60 * 60

export const EMAIL_CHANGE_LIMIT = { limit: 5, ttl: minutes(5) }
