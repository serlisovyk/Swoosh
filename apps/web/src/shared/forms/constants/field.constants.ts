import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@swoosh/shared'
import type { CodeMessages } from '../types'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const EMAIL_MESSAGES: CodeMessages = {
  REQUIRED: 'Enter your email.',
  INVALID: 'Enter a correct email, such as jane@example.com.',
  TOO_LONG: `An email has up to ${EMAIL_MAX_LENGTH} characters.`,
  TAKEN: 'An account with this email already exists.',
}

export const PASSWORD_MESSAGES: CodeMessages = {
  REQUIRED: 'Enter your password.',
  TOO_SHORT: `A password has at least ${PASSWORD_MIN_LENGTH} characters.`,
  TOO_LONG: `A password has up to ${PASSWORD_MAX_LENGTH} characters.`,
}

export const REPEAT_PASSWORD_MESSAGES: CodeMessages = {
  REQUIRED: 'Repeat the password.',
  INVALID: 'The passwords do not match.',
}

export const NAME_MESSAGES: CodeMessages = {
  TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
  INVALID: 'A name cannot contain a web address.',
}

export const PHONE_MESSAGES: CodeMessages = {
  INVALID: 'Use up to 20 digits and nothing else.',
}
