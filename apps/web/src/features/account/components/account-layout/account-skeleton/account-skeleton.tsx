import { Skeleton } from '@swoosh/ui'
import styles from './account-skeleton.module.css'

export function AccountSkeleton() {
  return (
    <section
      className={styles.skeleton}
      aria-label="Loading account"
      aria-busy="true"
    >
      <Skeleton className={styles.greeting} />
      <Skeleton className={styles.button} />
    </section>
  )
}
