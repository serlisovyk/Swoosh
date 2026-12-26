import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { PROMO_CODE_MAX_LENGTH } from '@swoosh/shared'
import type { ApplyPromoCodeInput } from '@/shared/graphql/generated'
import { checkPromoCode } from '../validation'
import { PROMO_CODE_PROBLEM_MESSAGES } from './cart.constants'

export const PROMO_CODE_FIELDS: FormItem<ApplyPromoCodeInput>[] = [
  {
    type: FIELD_TYPE.TEXT,
    name: 'code',
    label: 'Promo code',
    variant: 'line',
    autoComplete: 'off',
    check: checkPromoCode,
    messages: {
      ...PROMO_CODE_PROBLEM_MESSAGES,
      REQUIRED: 'Enter a promo code.',
      TOO_LONG: `A promo code has up to ${PROMO_CODE_MAX_LENGTH} characters.`,
      INVALID: 'There is no such promo code.',
    },
  },
]
