import Link from 'next/link'
import { formatPrice } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import type { OrderItemRowProps } from '../../../types'
import styles from './order-item-row.module.css'

export function OrderItemRow({ item }: OrderItemRowProps) {
  const { name, productSlug, color, size, quantity, sum } = item

  return (
    <tr>
      <th scope="row">
        {productSlug ? (
          <Link href={ROUTES.PRODUCT(productSlug)} className={styles.name}>
            {name}
          </Link>
        ) : (
          name
        )}{' '}
        <span className={styles.quantity}>×{quantity}</span>{' '}
        <span className={styles.details}>
          <span>Color: {color}</span> <span>Size: {size}</span>
        </span>
      </th>
      <td>{formatPrice(sum)}</td>
    </tr>
  )
}
