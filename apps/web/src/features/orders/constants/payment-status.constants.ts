import { PaymentStatus } from '@/shared/graphql/generated'

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  [PaymentStatus.UNPAID]: 'Not paid',
  [PaymentStatus.PAID]: 'Paid',
  [PaymentStatus.REFUNDING]: 'Being refunded',
  [PaymentStatus.REFUNDED]: 'Refunded',
  [PaymentStatus.REFUND_FAILED]: 'Refund failed',
}
