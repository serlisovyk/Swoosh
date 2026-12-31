import type { CodeMessages } from '@swoosh/forms'
import { NAME_MAX_LENGTH } from '@swoosh/shared'

export const NAME_MESSAGES: CodeMessages = {
  TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
  INVALID: 'A name cannot contain a web address.',
}
