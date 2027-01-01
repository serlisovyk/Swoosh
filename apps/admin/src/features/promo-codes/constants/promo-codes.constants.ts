import {
  CENTS_IN_DOLLAR,
  PRICE_MAX,
  PROMO_CODE_MAX_LENGTH,
  PROMO_CODE_PERCENT_MAX,
  PROMO_CODE_USES_MAX,
} from '@swoosh/shared'
import type { StatusTone } from '@/shared/types'
import type { PromoCodeState } from '../types'

export const GUEST_REASON_ID = 'guest-promo-code-reason'

export const RESULTS_ID = 'promo-code-results'

export const MINIMUM_SUM_HINT = 'Counts only items at full price.'

export const PASSED_END_WARNING =
  'This moment has passed: the code will not work.'

export const KEPT_DISCOUNT_NOTE = 'Placed orders keep their discount.'

const MONEY_MESSAGE = `Enter dollars from 0.01 to ${PRICE_MAX / CENTS_IN_DOLLAR}, for example 15 or 15.50.`

export const PROMO_CODES_PAGE_SIZE = 20

export const WHOLE_NUMBER_PATTERN = /^\d+$/

export const ENDS_FORMAT = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeStyle: 'short',
})

export const DISCOUNT_KIND = {
  PERCENT: 'percent',
  AMOUNT: 'amount',
} as const

export const PROMO_CODE_MESSAGES = {
  code: {
    REQUIRED: 'Enter a code.',
    TOO_LONG: `A code has up to ${PROMO_CODE_MAX_LENGTH} characters.`,
    TAKEN: 'This code already exists',
  },
  percent: {
    REQUIRED: 'Enter a percent.',
    INVALID: `Enter a whole number from 1 to ${PROMO_CODE_PERCENT_MAX}.`,
  },
  amount: { REQUIRED: 'Enter an amount.', INVALID: MONEY_MESSAGE },
  minimumSum: { INVALID: MONEY_MESSAGE },
  maxUses: {
    INVALID: `Enter a whole number from 1 to ${PROMO_CODE_USES_MAX}.`,
  },
  expiresAt: { INVALID: 'Check the year of the date.' },
}

export const PROMO_CODE_STATE = {
  OFF: 'OFF',
  EXPIRED: 'EXPIRED',
  USED_UP: 'USED_UP',
  ACTIVE: 'ACTIVE',
} as const

export const STATE_LABELS: Record<PromoCodeState, string> = {
  [PROMO_CODE_STATE.OFF]: 'Off',
  [PROMO_CODE_STATE.EXPIRED]: 'Expired',
  [PROMO_CODE_STATE.USED_UP]: 'Used up',
  [PROMO_CODE_STATE.ACTIVE]: 'Active',
}

export const STATE_TONES: Record<PromoCodeState, StatusTone> = {
  [PROMO_CODE_STATE.OFF]: 'grey',
  [PROMO_CODE_STATE.EXPIRED]: 'red',
  [PROMO_CODE_STATE.USED_UP]: 'orange',
  [PROMO_CODE_STATE.ACTIVE]: 'green',
}
