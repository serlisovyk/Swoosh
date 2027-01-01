import { formatPrice } from '@swoosh/shared'
import { RecordSection } from '@/shared/record'
import { toLeftOutLine } from '../../../../utils'
import type { CustomerPartProps } from '../../../../types'
import styles from './customer-purchases.module.css'

export function CustomerPurchases({ customer }: CustomerPartProps) {
  const { orderCount, orderTotal, leftOutOrderCount, emailConfirmedAt } =
    customer

  return (
    <RecordSection title="Purchases">
      <dl className={styles.numbers}>
        <div className={styles.line}>
          <dt>Orders</dt>
          <dd className={styles.value}>{orderCount}</dd>
        </div>
        <div className={styles.line}>
          <dt>Total spent</dt>
          <dd className={styles.value}>{formatPrice(orderTotal)}</dd>
        </div>
      </dl>
      {leftOutOrderCount > 0 && <p>{toLeftOutLine(leftOutOrderCount)}</p>}
      {!emailConfirmedAt && (
        <p>
          Orders placed without signing in are not shown until the email is
          confirmed.
        </p>
      )}
    </RecordSection>
  )
}
