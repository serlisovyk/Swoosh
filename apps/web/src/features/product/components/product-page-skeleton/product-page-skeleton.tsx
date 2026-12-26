import { Skeleton } from '@swoosh/ui'
import styles from './product-page-skeleton.module.css'

export function ProductPageSkeleton() {
  return (
    <section
      className={styles.skeleton}
      aria-label="Loading product"
      aria-busy="true"
    >
      <Skeleton className={styles.photo} />
      <div className={styles.summary}>
        <Skeleton className={styles.name} />
        <Skeleton className={styles.text} />
        <Skeleton className={styles.colors} />
        <Skeleton className={styles.sizes} />
        <Skeleton className={styles.price} />
      </div>
    </section>
  )
}
