import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { minutes } from '@/shared/utils'

export const PROMO_CODE_NOT_FOUND_MESSAGE = 'Promo code not found'

export const PROMO_CODE_INDEX = 'promo_codes_code_unique'

export const PROMO_CODE_DISCOUNT_CHECK = 'promo_codes_discount_check'

export const PROMO_CODE_PERCENT_MAX = 100

export const GUEST_PROMO_CODES_LIMIT = { limit: 30, ttl: minutes(1) }

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [PROMO_CODE_INDEX, { code: FIELD_ERROR_CODE.TAKEN }],
  [
    PROMO_CODE_DISCOUNT_CHECK,
    { percent: FIELD_ERROR_CODE.INVALID, amount: FIELD_ERROR_CODE.INVALID },
  ],
])
