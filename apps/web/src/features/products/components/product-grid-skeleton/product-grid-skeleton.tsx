import { Skeleton } from '@swoosh/ui'
import { SKELETON_CARD_KEYS } from '../../constants'
import gridStyles from '../../styles/product-grid.module.css'
import styles from './product-grid-skeleton.module.css'

export function ProductGridSkeleton() {
  return (
    <ul
      className={gridStyles.grid}
      aria-label="Loading products"
      aria-busy="true"
    >
      {SKELETON_CARD_KEYS.map((key) => (
        <li key={key} className={styles.card}>
          <Skeleton className={styles.photo ?? ''} />
          <Skeleton className={styles.name ?? ''} />
          <Skeleton className={styles.price ?? ''} />
        </li>
      ))}
    </ul>
  )
}
