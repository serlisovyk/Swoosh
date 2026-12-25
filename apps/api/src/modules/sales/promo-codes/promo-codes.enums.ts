import { registerEnumType } from '@nestjs/graphql'
import { FIELD_ERROR_CODE } from '@swoosh/shared'

export const PROMO_CODE_PROBLEM = {
  SWITCHED_OFF: FIELD_ERROR_CODE.SWITCHED_OFF,
  EXPIRED: FIELD_ERROR_CODE.EXPIRED,
  USED_UP: FIELD_ERROR_CODE.USED_UP,
  NO_FULL_PRICE_ITEMS: FIELD_ERROR_CODE.NO_FULL_PRICE_ITEMS,
  BELOW_MINIMUM: FIELD_ERROR_CODE.BELOW_MINIMUM,
} as const

export type PromoCodeProblem =
  (typeof PROMO_CODE_PROBLEM)[keyof typeof PROMO_CODE_PROBLEM]

registerEnumType(PROMO_CODE_PROBLEM, {
  name: 'PromoCodeProblem',
  description: 'Why a promo code takes nothing off',
  valuesMap: {
    SWITCHED_OFF: { description: 'The shop switched the code off' },
    EXPIRED: { description: 'The time of the code is over' },
    USED_UP: { description: 'All its uses are spent' },
    NO_FULL_PRICE_ITEMS: {
      description:
        'No item that can be bought is at full price, and a code counts full prices only',
    },
    BELOW_MINIMUM: {
      description: 'The items at full price cost less than the code asks for',
    },
  },
})
