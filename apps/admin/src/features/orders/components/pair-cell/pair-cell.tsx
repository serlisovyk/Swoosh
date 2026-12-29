import { Thumbnail } from '@/shared/components'
import type { PairRowProps } from '../../types'
import styles from './pair-cell.module.css'
import cellStyles from '@/shared/list/styles/row-cell.module.css'

export function PairCell({ pair }: PairRowProps) {
  const { name, color, size, photo } = pair

  return (
    <div className={styles.pair}>
      <Thumbnail url={photo?.sizes[0]?.url} />
      <div>
        <span className={cellStyles.strong}>{name}</span>
        <span className={cellStyles.secondary}>
          {color}, size {size}
        </span>
      </div>
    </div>
  )
}
