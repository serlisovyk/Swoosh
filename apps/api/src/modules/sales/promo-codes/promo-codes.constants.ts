import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const PROMO_CODE_INDEX = 'promo_codes_code_unique'

export const PROMO_CODE_DISCOUNT_CHECK = 'promo_codes_discount_check'

export const FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  [PROMO_CODE_INDEX, { code: FIELD_ERROR_CODE.TAKEN }],
  [
    PROMO_CODE_DISCOUNT_CHECK,
    { percent: FIELD_ERROR_CODE.INVALID, amount: FIELD_ERROR_CODE.INVALID },
  ],
])

export const PROMO_CODE_PROBLEM = {
  SWITCHED_OFF: FIELD_ERROR_CODE.SWITCHED_OFF,
  EXPIRED: FIELD_ERROR_CODE.EXPIRED,
  USED_UP: FIELD_ERROR_CODE.USED_UP,
  NO_FULL_PRICE_ITEMS: FIELD_ERROR_CODE.NO_FULL_PRICE_ITEMS,
  BELOW_MINIMUM: FIELD_ERROR_CODE.BELOW_MINIMUM,
} as const

export const PROMO_CODE_PERCENT_MAX = 100

export const PROMO_CODE_NOT_FOUND_MESSAGE = 'Promo code not found'

export const PROMO_CODE_NOT_INSERTED_MESSAGE = 'No promo code was inserted'
