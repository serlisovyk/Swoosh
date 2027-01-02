import {
  FIELD_ERROR_CODE,
  formatPrice,
  ONLINE_PAYMENT_MAX,
  PAYMENT_METHOD_LABELS,
} from '@swoosh/shared'
import { API_FAILURE_CODE, type ApiFailure } from '@/shared/apollo'
import { PaymentMethod } from '@/shared/graphql/generated'
import type { AddressValues } from '../types'

export const ORDER_PARAMETER = 'order'

export const TOTAL_CHANGED_MESSAGE =
  'The total of your order has changed. Check it and place the order again.'

export const NAME_WORD_GAP = /\s+/

export const ADDRESS_REQUIRED_MESSAGES: Partial<
  Record<keyof AddressValues, string>
> = {
  region: 'Enter your region.',
  city: 'Enter your city.',
  street: 'Enter your street.',
  postalCode: 'Enter your postal code.',
  house: 'Enter your house number.',
}

export const CART_UPDATED_FAILURE: ApiFailure = {
  code: API_FAILURE_CODE.CONFLICT,
  message:
    'Your cart was still being updated. Check it and place the order again.',
}

export const CART_REFUSAL_MESSAGES: Partial<Record<string, string>> = {
  [FIELD_ERROR_CODE.UNAVAILABLE]:
    'Some items can no longer be bought as they are. Check your order and place it again.',
  [FIELD_ERROR_CODE.REQUIRED]:
    'Your cart is empty. Check it and place the order again.',
}

const ONLINE_LIMIT = formatPrice(ONLINE_PAYMENT_MAX)

export const ONLINE_REFUSAL_MESSAGE = `An order paid online is up to ${ONLINE_LIMIT}. Choose another way to pay.`

export const PAYMENT_CHOICES = [
  {
    value: PaymentMethod.ONLINE,
    label: `${PAYMENT_METHOD_LABELS.ONLINE} — up to ${ONLINE_LIMIT}`,
  },
  {
    value: PaymentMethod.CARD_ON_RECEIPT,
    label: PAYMENT_METHOD_LABELS.CARD_ON_RECEIPT,
  },
  { value: PaymentMethod.CASH, label: PAYMENT_METHOD_LABELS.CASH },
]
