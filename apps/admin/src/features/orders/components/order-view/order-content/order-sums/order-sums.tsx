import { toSumLines } from '../../../../utils'
import type { OrderPartProps } from '../../../../types'
import styles from './order-sums.module.css'

export function OrderSums({ order }: OrderPartProps) {
  const lines = toSumLines(order)

  return (
    <dl className={styles.sums}>
      {lines.map(({ label, value }) => (
        <div key={label} className={styles.line}>
          <dt>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
