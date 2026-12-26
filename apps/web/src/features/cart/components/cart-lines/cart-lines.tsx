import type { CartLinesProps } from '../../types'
import { CartLineRow } from '../cart-line-row'
import { ClearCartButton } from '../clear-cart-button'
import styles from './cart-lines.module.css'

export function CartLines({ lines }: CartLinesProps) {
  return (
    <div className={styles.lines}>
      <div className={styles.table}>
        <div className={styles.header} aria-hidden="true">
          <span>Product</span>
          <span>Price</span>
          <span>Quantity</span>
          <span>Sum</span>
        </div>
        <ul className={styles.list}>
          {lines.map((line) => (
            <CartLineRow key={line.sizeId} line={line} />
          ))}
        </ul>
      </div>
      <ClearCartButton />
    </div>
  )
}
