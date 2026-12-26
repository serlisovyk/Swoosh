import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@swoosh/shared'
import type { FieldMessages } from '@/shared/forms'

export const WRONG_CREDENTIALS_MESSAGE = 'Wrong email or password.'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const LOGIN_MESSAGES: FieldMessages = {
  email: {
    REQUIRED: 'Enter your email.',
    INVALID: 'Enter a correct email, such as jane@example.com.',
    TOO_LONG: `An email has up to ${EMAIL_MAX_LENGTH} characters.`,
  },
  password: {
    REQUIRED: 'Enter your password.',
    TOO_SHORT: `A password has at least ${PASSWORD_MIN_LENGTH} characters.`,
    TOO_LONG: `A password has up to ${PASSWORD_MAX_LENGTH} characters.`,
  },
}
