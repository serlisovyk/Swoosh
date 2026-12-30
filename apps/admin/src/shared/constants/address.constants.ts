import { SLUG_MAX_LENGTH } from '@swoosh/shared'

export const ADDRESS_WARNING = 'Links to the old address will stop working.'

export const ADDRESS_MESSAGES = {
  REQUIRED: 'Enter an address.',
  INVALID: 'Use small Latin letters, digits and single hyphens.',
  TOO_LONG: `An address has up to ${SLUG_MAX_LENGTH} characters.`,
  TAKEN: 'This address is taken',
}
