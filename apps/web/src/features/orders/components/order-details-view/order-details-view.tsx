import Link from 'next/link'
import { formatDate } from '@swoosh/shared'
import { Heading, Icon } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { OrderDetailsViewProps } from '../../types'
import { OrderPayment } from '../order-payment'
import { OrderStatusBadge } from '../order-status-badge'
import { OrderTable } from '../order-table'
import { OrderRecipient } from './order-recipient'
import styles from './order-details-view.module.css'

export function OrderDetailsView({
  order,
  isInAccount,
  proof,
  onRefresh,
}: OrderDetailsViewProps) {
  const { number, createdAt, status, deliveryMethod, cancellationReason } =
    order

  return (
    <div className={styles.order}>
      <div className={styles.header}>
        <Heading level={isInAccount ? 3 : 1} className={styles.number}>
          Order #{number}
        </Heading>
        {isInAccount && (
          <Link href={ROUTES.ACCOUNT_ORDERS} className={styles.back}>
            <Icon name="chevron-left" />
            Back to orders
          </Link>
        )}
        <p className={styles.placed}>
          Placed on <strong>{formatDate(createdAt)}</strong> Order status:{' '}
          <OrderStatusBadge status={status} deliveryMethod={deliveryMethod} />
        </p>
        {cancellationReason && (
          <p className={styles.reason}>Reason: {cancellationReason}</p>
        )}
      </div>
      <OrderPayment order={order} proof={proof} onRefresh={onRefresh} />
      <OrderTable order={order} />
      <OrderRecipient order={order} />
    </div>
  )
}
