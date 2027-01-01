import { Thumbnail } from '@/shared/components'
import { SHOWN_PHOTOS } from '../../constants'
import type { OrderCellProps } from '../../types'
import { PairNames } from '../pair-names'
import styles from './pairs-cell.module.css'

export function PairsCell({ order }: OrderCellProps) {
  const { items } = order

  const shownItems = items.slice(0, SHOWN_PHOTOS)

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
      <PairNames items={items} />
    </div>
  )
}
