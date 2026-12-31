import {
  EMAIL_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@swoosh/shared'
import type { CodeMessages } from '../types'
import { FIELD_TYPE } from './field-type.constants'

export const DEFAULT_FIELD_MESSAGE = 'Check this field.'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const REPEAT_PASSWORD_MESSAGES: CodeMessages = {
  REQUIRED: 'Repeat the password.',
  INVALID: 'The passwords do not match.',
}

export const TYPE_MESSAGES: Partial<Record<string, CodeMessages>> = {
  [FIELD_TYPE.EMAIL]: {
    REQUIRED: 'Enter your email.',
    INVALID: 'Enter a correct email, such as jane@example.com.',
    TOO_LONG: `An email has up to ${EMAIL_MAX_LENGTH} characters.`,
    TAKEN: 'An account with this email already exists.',
  },
  [FIELD_TYPE.PASSWORD]: {
    REQUIRED: 'Enter your password.',
    TOO_SHORT: `A password has at least ${PASSWORD_MIN_LENGTH} characters.`,
    TOO_LONG: `A password has up to ${PASSWORD_MAX_LENGTH} characters.`,
  },
  [FIELD_TYPE.RATING]: { REQUIRED: 'Choose a rating.' },
  [FIELD_TYPE.DATE_TIME]: { REQUIRED: 'Enter both the date and the time.' },
  [FIELD_TYPE.PHONE]: { INVALID: 'Use up to 20 digits and nothing else.' },
}
