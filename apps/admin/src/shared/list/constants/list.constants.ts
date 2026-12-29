import { EMAIL_MAX_LENGTH } from '@swoosh/shared'
import type { FilterOption } from '../types'

export const PAGE_PARAMETER = 'page'

export const SEARCH_DELAY_MS = 300

export const SEARCH_MAX_LENGTH = EMAIL_MAX_LENGTH

export const ALL_OPTION: FilterOption = { value: '', label: 'All' }
