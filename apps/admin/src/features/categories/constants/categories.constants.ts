import { NAME_MAX_LENGTH } from '@swoosh/shared'

export const GUEST_REASON_ID = 'guest-category-reason'

export const CREATE_BUTTON_ID = 'category-create'

export const IN_USE_MESSAGE =
  'This category still has products, maybe drafts or ones taken off sale. Move them to another category first.'

export const NAME_MESSAGES = {
  REQUIRED: 'Enter a name.',
  TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
  TAKEN: 'This name is taken',
}
