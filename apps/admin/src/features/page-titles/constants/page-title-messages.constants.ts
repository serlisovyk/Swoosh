import {
  PAGE_DESCRIPTION_MAX_LENGTH,
  PAGE_TITLE_MAX_LENGTH,
} from '@swoosh/shared'

const ONE_LINE_MESSAGE = 'Write it in one line.'

export const TITLE_MESSAGES = {
  TOO_LONG: `A title has up to ${PAGE_TITLE_MAX_LENGTH} characters.`,
  INVALID: ONE_LINE_MESSAGE,
}

export const DESCRIPTION_MESSAGES = {
  TOO_LONG: `A description has up to ${PAGE_DESCRIPTION_MAX_LENGTH} characters.`,
  INVALID: ONE_LINE_MESSAGE,
}
