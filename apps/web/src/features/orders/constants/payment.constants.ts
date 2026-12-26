import { PAYMENT_WAIT_HOURS } from '@swoosh/shared'
import type { PaymentNotice, PaymentState } from '../types'

export const PAYMENT_RETURN_PARAMETER = 'from'

export const PAYMENT_RETURN_VALUE = 'payment'

export const PLANNED_PAYMENT_KEY = 'swoosh.plannedPayment'

export const ORDER_PAGE_ADDRESS_KEY = 'swoosh.orderPageAddress'

export const NOT_PAYABLE_MESSAGE = 'This order can no longer be paid.'

export const PAYMENT_CHECK_INTERVAL_MS = 5000

export const PAYMENT_CHECK_LIMIT = 6

export const PAYMENT_STATE = {
  PAID: 'PAID',
  WAITING: 'WAITING',
  UNANSWERED: 'UNANSWERED',
  UNPAID: 'UNPAID',
} as const

export const PAYMENT_NOTICES: Record<PaymentState, PaymentNotice> = {
  [PAYMENT_STATE.PAID]: {
    ICON: 'check',
    TEXT: 'The payment has arrived. Your order is paid.',
  },
  [PAYMENT_STATE.WAITING]: {
    ICON: 'loader',
    TEXT: 'Waiting for the answer of the payment service…',
  },
  [PAYMENT_STATE.UNANSWERED]: {
    ICON: 'circle-alert',
    TEXT: 'The payment service has not answered yet. We will send you a letter when the payment arrives.',
  },
  [PAYMENT_STATE.UNPAID]: {
    ICON: 'credit-card',
    TEXT: `Your order is not paid yet. It is cancelled if it is not paid within ${PAYMENT_WAIT_HOURS} hours.`,
  },
}
