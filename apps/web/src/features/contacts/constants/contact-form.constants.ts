import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '@swoosh/shared'
import { EMAIL_MESSAGES, type FieldMessages } from '@/shared/forms'

export const CONTACT_MESSAGES: FieldMessages = {
  name: {
    REQUIRED: 'Enter your name.',
    TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
  },
  email: EMAIL_MESSAGES,
  message: {
    REQUIRED: 'Enter your message.',
    TOO_LONG: `A message has up to ${MESSAGE_MAX_LENGTH} characters.`,
  },
}
