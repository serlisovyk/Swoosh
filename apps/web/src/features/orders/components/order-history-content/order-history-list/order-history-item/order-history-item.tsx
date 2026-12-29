import Link from 'next/link'
import { formatDate, formatPrice } from '@swoosh/shared'
import { Icon } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { OrderHistoryItemProps } from '../../../../types'
import { OrderStatusBadge } from '../../../order-status-badge'
import styles from './order-history-item.module.css'

export function OrderHistoryItem({ order }: OrderHistoryItemProps) {
  const { id, number, createdAt, status, deliveryMethod, total } = order

  return (
    <li className={styles.order}>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt className={styles.term}>Number</dt>
          <dd className={styles.value}>#{number}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.term}>Date</dt>
          <dd className={styles.value}>{formatDate(createdAt)}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.term}>Status</dt>
          <dd className={styles.value}>
            <OrderStatusBadge status={status} deliveryMethod={deliveryMethod} />
          </dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.term}>Total</dt>
          <dd className={styles.total}>{formatPrice(total)}</dd>
        </div>
      </dl>
      <Link
        href={ROUTES.ACCOUNT_ORDER(id)}
        className={styles.link}
        aria-label={`View order #${number}`}
      >
        <span className={styles.linkText}>View order</span>
        <Icon name="chevron-right" />
      </Link>
    </li>
  )
}
