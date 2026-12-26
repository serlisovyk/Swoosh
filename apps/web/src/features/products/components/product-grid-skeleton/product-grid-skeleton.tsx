import { Skeleton } from '@swoosh/ui'
import gridStyles from '../../styles/product-grid.module.css'
import styles from './product-grid-skeleton.module.css'

export function ProductGridSkeleton() {
  const cardKeys = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth']

  return (
    <ul
      className={gridStyles.grid}
      aria-label="Loading products"
      aria-busy="true"
    >
      {cardKeys.map((key) => (
        <li key={key} className={styles.card}>
          <Skeleton className={styles.photo ?? ''} />
          <Skeleton className={styles.name ?? ''} />
          <Skeleton className={styles.price ?? ''} />
        </li>
      ))}
    </ul>
  )
}
