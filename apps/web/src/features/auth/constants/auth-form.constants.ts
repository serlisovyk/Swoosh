import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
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

export const REGISTER_MESSAGES: FieldMessages = {
  ...LOGIN_MESSAGES,
  email: {
    ...LOGIN_MESSAGES.email,
    TAKEN: 'An account with this email already exists.',
  },
  name: {
    TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
    INVALID: 'A name cannot contain a web address.',
  },
  phone: {
    INVALID: 'Use up to 20 digits and nothing else.',
  },
  repeatPassword: {
    REQUIRED: 'Repeat the password.',
    INVALID: 'The passwords do not match.',
  },
  consent: {
    REQUIRED: 'Agree to the processing of your data to register.',
  },
}
