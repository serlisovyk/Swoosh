import { holdOrderOnEnter } from '../../utils/enter-key'
import type { OrderLinesProps } from '../../types'
import { OrderLine } from './order-line'
import styles from './order-lines.module.css'

export function OrderLines({ lines }: OrderLinesProps) {
  return (
    <div role="presentation" onKeyDown={holdOrderOnEnter}>
      <ul className={styles.lines}>
        {lines.map((line) => (
          <OrderLine key={line.sizeId} line={line} />
        ))}
      </ul>
    </div>
  )
}
