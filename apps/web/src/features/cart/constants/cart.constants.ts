import {
  CART_ITEM_QUANTITY_MAX,
  CART_ITEMS_MAX,
  ERROR_CODE,
  PROMO_CODE_MAX_LENGTH,
} from '@swoosh/shared'
import type { FieldMessages } from '@/shared/forms'
import { CartItemState, PromoCodeProblem } from '@/shared/graphql/generated'

export const NOT_ENOUGH_STOCK_MESSAGE = `Not enough pairs in stock, ${CART_ITEM_QUANTITY_MAX} at most.`

export const GUEST_ID = 'guest'

export const QUANTITY_PAUSE_MS = 400

export const CART_FAILURE_MESSAGES: Partial<Record<string, string>> = {
  [ERROR_CODE.CONFLICT]: `The cart holds up to ${CART_ITEMS_MAX} different items.`,
  [ERROR_CODE.NOT_FOUND]: 'This item is no longer on sale.',
}

export const LINE_STATE_REASONS: Partial<Record<CartItemState, string>> = {
  [CartItemState.OUT_OF_STOCK]: 'Sold out',
  [CartItemState.WITHDRAWN]: 'No longer on sale',
}

export const PROMO_CODE_PROBLEM_MESSAGES: Record<PromoCodeProblem, string> = {
  [PromoCodeProblem.SWITCHED_OFF]: 'This promo code is switched off.',
  [PromoCodeProblem.EXPIRED]: 'This promo code has expired.',
  [PromoCodeProblem.USED_UP]: 'This promo code is used up.',
  [PromoCodeProblem.NO_FULL_PRICE_ITEMS]:
    'This code does not work on sale items.',
  [PromoCodeProblem.BELOW_MINIMUM]:
    'The items at full price are below the minimum for this code.',
}

export const PROMO_CODE_MESSAGES: FieldMessages = {
  code: {
    ...PROMO_CODE_PROBLEM_MESSAGES,
    REQUIRED: 'Enter a promo code.',
    TOO_LONG: `A promo code has up to ${PROMO_CODE_MAX_LENGTH} characters.`,
    INVALID: 'There is no such promo code.',
  },
}

export const SKELETON_LINE_KEYS = ['first', 'second', 'third']
