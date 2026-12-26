import { formatDate, formatPrice } from '@swoosh/shared'
import { PAYMENT_METHOD_LABELS } from '../../../constants'
import type { PlacedOrderProps } from '../../../types'
import styles from './order-facts.module.css'

export function OrderFacts({ order }: PlacedOrderProps) {
  const { number, createdAt, total, paymentMethod } = order

  return (
    <dl className={styles.facts}>
      <div className={styles.fact}>
        <dt>Order number:</dt>
        <dd>#{number}</dd>
      </div>
      <div className={styles.fact}>
        <dt>Date:</dt>
        <dd>{formatDate(createdAt)}</dd>
      </div>
      <div className={styles.fact}>
        <dt>Total:</dt>
        <dd>{formatPrice(total)}</dd>
      </div>
      <div className={styles.fact}>
        <dt>Payment method:</dt>
        <dd>{PAYMENT_METHOD_LABELS[paymentMethod]}</dd>
      </div>
    </dl>
  )
}
