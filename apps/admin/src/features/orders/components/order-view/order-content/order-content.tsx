import { useRef } from 'react'
import { OrderHistory } from '@/features/journal'
import { Page } from '@/shared/components'
import { isStaffOrder } from '../../../utils'
import type { OrderPartProps } from '../../../types'
import { OrderSection } from '../../order-section'
import { OrderActions } from './order-actions'
import { OrderCustomer } from './order-customer'
import { OrderDelivery } from './order-delivery'
import { OrderNote } from './order-note'
import { OrderPairs } from './order-pairs'
import { OrderPayment } from './order-payment'
import { OrderStatusLines } from './order-status-lines'
import { OrderSums } from './order-sums'
import styles from './order-content.module.css'

export function OrderContent({ order }: OrderPartProps) {
  const stateRef = useRef<HTMLDivElement>(null)

  const { number } = order

  return (
    <Page heading={`Order ${number}`}>
      <div ref={stateRef} tabIndex={-1} className={styles.state}>
        <OrderStatusLines order={order} />
        <OrderActions
          order={order}
          onAnswer={() => stateRef.current?.focus()}
        />
      </div>
      <div className={styles.columns}>
        <div className={styles.column}>
          <OrderPairs order={order} />
          <OrderSums order={order} />
          {isStaffOrder(order) && order.comment && (
            <OrderSection title="Comment of the buyer">
              <p className={styles.comment}>{order.comment}</p>
            </OrderSection>
          )}
          {isStaffOrder(order) && (
            <OrderSection title="History">
              <OrderHistory
                key={`${order.status} ${order.paymentStatus} ${order.noteVersion}`}
                orderId={order.id}
              />
            </OrderSection>
          )}
        </div>
        <div className={styles.column}>
          <OrderPayment order={order} />
          <OrderCustomer order={order} />
          <OrderDelivery order={order} />
          {isStaffOrder(order) && <OrderNote order={order} />}
        </div>
      </div>
    </Page>
  )
}
