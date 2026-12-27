import { Page } from '@/shared/components'
import type { OrderPartProps } from '../../../types'
import { OrderSection } from '../../order-section'
import { OrderCustomer } from './order-customer'
import { OrderDelivery } from './order-delivery'
import { OrderNote } from './order-note'
import { OrderPairs } from './order-pairs'
import { OrderPayment } from './order-payment'
import { OrderStatusLines } from './order-status-lines'
import { OrderSums } from './order-sums'
import styles from './order-content.module.css'

export function OrderContent({ order }: OrderPartProps) {
  const { number, comment } = order

  return (
    <Page heading={`Order ${number}`}>
      <OrderStatusLines order={order} />
      <div className={styles.columns}>
        <div className={styles.column}>
          <OrderPairs order={order} />
          <OrderSums order={order} />
          {comment && (
            <OrderSection title="Comment of the buyer">
              <p className={styles.comment}>{comment}</p>
            </OrderSection>
          )}
        </div>
        <div className={styles.column}>
          <OrderPayment order={order} />
          <OrderCustomer order={order} />
          <OrderDelivery order={order} />
          <OrderNote order={order} />
        </div>
      </div>
    </Page>
  )
}
