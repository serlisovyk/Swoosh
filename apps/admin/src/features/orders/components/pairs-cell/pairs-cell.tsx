import { Thumbnail } from '@/shared/components'
import { SHOWN_PHOTOS } from '../../constants'
import type { OrderCellProps } from '../../types'
import styles from './pairs-cell.module.css'
import cellStyles from '@/shared/list/styles/row-cell.module.css'

export function PairsCell({ order }: OrderCellProps) {
  const { items } = order

  const shownItems = items.slice(0, SHOWN_PHOTOS)
  const firstItem = items[0]
  const pairCount = items.reduce((count, item) => count + item.quantity, 0)

  return (
    <div className={styles.pairs}>
      <div className={styles.photos}>
        {shownItems.map((item) => (
          <Thumbnail
            key={`${item.slug}-${item.color}-${item.size}`}
            url={item.photo?.sizes[0]?.url}
          />
        ))}
      </div>
      <div className={styles.names}>
        <span className={cellStyles.line}>{firstItem?.name}</span>
        <span className={cellStyles.secondary}>{firstItem?.color}</span>
        {pairCount > 1 && (
          <span className={cellStyles.secondary}>and {pairCount - 1} more</span>
        )}
      </div>
    </div>
  )
}
