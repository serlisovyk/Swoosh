import { formatPrice } from '@swoosh/shared'
import type { PairRowProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function PriceCell({ pair }: PairRowProps) {
  const { price, oldPrice } = pair

  return (
    <>
      <span className={styles.line}>{formatPrice(price)}</span>
      {oldPrice !== null && (
        <s className={styles.secondary}>{formatPrice(oldPrice)}</s>
      )}
    </>
  )
}
