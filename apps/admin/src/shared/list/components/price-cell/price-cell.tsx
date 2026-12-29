import { formatPrice } from '@swoosh/shared'
import type { PriceCellProps } from '../../types'
import styles from '../../styles/row-cell.module.css'

export function PriceCell({ price, oldPrice }: PriceCellProps) {
  return (
    <>
      <span className={styles.line}>{formatPrice(price)}</span>
      {oldPrice !== null && (
        <s className={styles.secondary}>{formatPrice(oldPrice)}</s>
      )}
    </>
  )
}
