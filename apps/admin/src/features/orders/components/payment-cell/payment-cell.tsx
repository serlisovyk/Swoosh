import { PaymentStatus } from '@/shared/graphql/generated'
import { PAYMENT_LABELS } from '../../constants'
import type { OrderCellProps } from '../../types'
import styles from '../../styles/order-cell.module.css'

export function PaymentCell({ order }: OrderCellProps) {
  const { paymentStatus, paymentMethod } = order

  const isFailed = paymentStatus === PaymentStatus.REFUND_FAILED

  return (
    <span className={isFailed ? styles.failed : styles.payment}>
      {PAYMENT_LABELS[paymentStatus ?? paymentMethod]}
    </span>
  )
}
