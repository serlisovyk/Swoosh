import { formatPrice } from '@swoosh/shared'
import type { ProductPriceProps } from '../../types'
import styles from './product-price.module.css'

export function ProductPrice({ product }: ProductPriceProps) {
  const { price, oldPrice } = product

  return (
    <p className={styles.prices}>
      <span className={styles.price}>{formatPrice(price)}</span>
      {oldPrice !== null && (
        <span className={styles.oldPrice}>
          <span className={styles.hidden}>Was </span>
          <s>{formatPrice(oldPrice)}</s>
        </span>
      )}
    </p>
  )
}
