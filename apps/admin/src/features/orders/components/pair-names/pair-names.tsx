import type { PairNamesProps } from '../../types'
import styles from './pair-names.module.css'
import cellStyles from '@/shared/list/styles/row-cell.module.css'

export function PairNames({ items }: PairNamesProps) {
  const firstItem = items[0]
  const pairCount = items.reduce((count, item) => count + item.quantity, 0)

  return (
    <div className={styles.names}>
      <span className={cellStyles.line}>{firstItem?.name}</span>
      <span className={cellStyles.secondary}>{firstItem?.color}</span>
      {pairCount > 1 && (
        <span className={cellStyles.secondary}>and {pairCount - 1} more</span>
      )}
    </div>
  )
}
