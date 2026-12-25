import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toSeconds, days, hours } from '@/shared/utils'

export const SESSION_COOKIE_NAME = 'swoosh_session'

export const EXPIRED_SESSIONS_JOB = 'remove-expired-sessions'

export const EXPIRED_TOKENS_JOB = 'remove-expired-tokens'

export const EXPIRED_CLEANUP_CRON = '0 3 * * *'

export const PASSWORD_RESET_JOB = 'request-password-reset'

export const EMAIL_CONFIRMATION_JOB = 'send-email-confirmation'

export const WRONG_CREDENTIALS_MESSAGE = 'Wrong email or password'

export const SESSION_LIFETIME_SECONDS = toSeconds(days(30))

export const PASSWORD_RESET_LIFETIME_SECONDS = toSeconds(hours(1))

export const EMAIL_CONFIRMATION_LIFETIME_SECONDS = toSeconds(days(3))

export const EMAIL_CHANGE_LIFETIME_SECONDS = toSeconds(days(3))

export const TOKEN_MAX_LENGTH = 64

export const WRONG_CURRENT_PASSWORD = {
  currentPassword: FIELD_ERROR_CODE.INVALID,
}

export const TOKEN_PURPOSE = {
  PASSWORD_RESET: 'PASSWORD_RESET',
  EMAIL_CONFIRMATION: 'EMAIL_CONFIRMATION',
  EMAIL_CHANGE: 'EMAIL_CHANGE',
} as const
