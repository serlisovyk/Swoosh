import { useRef } from 'react'
import { SubjectHistory } from '@/features/journal'
import { Page } from '@/shared/components'
import { RecordColumns, RecordHead, RecordSection } from '@/shared/record'
import { isStaffOrder } from '../../../utils'
import type { OrderPartProps } from '../../../types'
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
      <RecordHead ref={stateRef}>
        <OrderStatusLines order={order} />
        <OrderActions
          order={order}
          onAnswer={() => stateRef.current?.focus()}
        />
      </RecordHead>
      <RecordColumns
        main={
          <>
            <OrderPairs order={order} />
            <OrderSums order={order} />
            {isStaffOrder(order) && order.comment && (
              <RecordSection title="Comment of the buyer">
                <p className={styles.comment}>{order.comment}</p>
              </RecordSection>
            )}
            {isStaffOrder(order) && (
              <RecordSection title="History">
                <SubjectHistory
                  key={`${order.status} ${order.paymentStatus} ${order.noteVersion}`}
                  subjectId={order.id}
                />
              </RecordSection>
            )}
          </>
        }
        side={
          <>
            <OrderPayment order={order} />
            <OrderCustomer order={order} />
            <OrderDelivery order={order} />
            {isStaffOrder(order) && <OrderNote order={order} />}
          </>
        }
      />
    </Page>
  )
}
