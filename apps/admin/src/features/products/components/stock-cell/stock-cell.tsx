import { toTotalStock } from '../../utils'
import type { ProductCellProps } from '../../types'
import styles from './stock-cell.module.css'

export function StockCell({ product }: ProductCellProps) {
  const total = toTotalStock(product)

  if (total === 0) return <span className={styles.soldOut}>Sold out</span>

  return total
}
