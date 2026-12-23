import { minutes } from '@nestjs/throttler'

export const SESSION_COOKIE_NAME = 'swoosh_session'

export const SESSION_TOKEN_BYTES = 32

export const SESSION_LIFETIME_SECONDS = 30 * 24 * 60 * 60

export const EXPIRED_SESSIONS_JOB = 'remove-expired-sessions'

export const EXPIRED_SESSIONS_CRON = '0 3 * * *'

export const WRONG_CREDENTIALS_MESSAGE = 'Wrong email or password'

export const LOGIN_LIMIT = { limit: 5, ttl: minutes(1) }

export const REGISTER_LIMIT = { limit: 5, ttl: minutes(5) }
