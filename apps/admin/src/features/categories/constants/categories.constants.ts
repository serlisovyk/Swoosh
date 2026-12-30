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

export const MOVE_DIRECTION = { UP: 'UP', DOWN: 'DOWN' } as const

export const MOVE_STEPS = {
  [MOVE_DIRECTION.UP]: -1,
  [MOVE_DIRECTION.DOWN]: 1,
} as const

export const OPPOSITE_DIRECTIONS = {
  [MOVE_DIRECTION.UP]: MOVE_DIRECTION.DOWN,
  [MOVE_DIRECTION.DOWN]: MOVE_DIRECTION.UP,
} as const

export const MOVE_BUTTONS = [
  { direction: MOVE_DIRECTION.UP, icon: 'chevron-up', word: 'up' },
  { direction: MOVE_DIRECTION.DOWN, icon: 'chevron-down', word: 'down' },
] as const
