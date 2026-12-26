import { formatPrice } from '@swoosh/shared'
import type { OrderItemRowProps } from '../../../../types'
import styles from './order-item-row.module.css'

export function OrderItemRow({ item }: OrderItemRowProps) {
  const { name, color, size, quantity, sum } = item

  return (
    <tr>
      <th scope="row">
        {name} <span className={styles.quantity}>×{quantity}</span>{' '}
        <span className={styles.details}>
          <span>Color: {color}</span> <span>Size: {size}</span>
        </span>
      </th>
      <td>{formatPrice(sum)}</td>
    </tr>
  )
}
