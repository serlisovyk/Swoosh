import { FAVORITES_MAX } from '@swoosh/shared'

export const FAVORITES_PAGE_SIZE = 12

export const LAST_POSSIBLE_PAGE = Math.ceil(FAVORITES_MAX / FAVORITES_PAGE_SIZE)
