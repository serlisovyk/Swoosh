import type { PairRowProps } from '../../types'
import { PairPhoto } from '../pair-photo'
import cellStyles from '../../styles/order-cell.module.css'
import styles from './pair-cell.module.css'

export function PairCell({ pair }: PairRowProps) {
  const { name, color, size } = pair

  return (
    <div className={styles.pair}>
      <PairPhoto item={pair} />
      <div>
        <span className={cellStyles.strong}>{name}</span>
        <span className={cellStyles.secondary}>
          {color}, size {size}
        </span>
      </div>
    </div>
  )
}
