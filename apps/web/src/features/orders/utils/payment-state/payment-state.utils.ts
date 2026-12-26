import { OrderStatus, PaymentStatus } from '@/shared/graphql/generated'
import { PAYMENT_STATE } from '../../constants'
import type { PayableOrder } from '../../types'

export function getPaymentState(
  { status, paymentStatus }: PayableOrder,
  isFromPayment: boolean,
) {
  if (paymentStatus === PaymentStatus.PAID) return PAYMENT_STATE.PAID

  const isAwaited =
    paymentStatus === PaymentStatus.UNPAID && status === OrderStatus.PROCESSING

  if (!isAwaited) return

  if (isFromPayment) return PAYMENT_STATE.WAITING

  return PAYMENT_STATE.UNPAID
}
