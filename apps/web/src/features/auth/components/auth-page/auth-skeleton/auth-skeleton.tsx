import { Skeleton } from '@swoosh/ui'
import styles from './auth-skeleton.module.css'

export function AuthSkeleton() {
  return (
    <section
      className={styles.skeleton}
      aria-label="Loading the form"
      aria-busy="true"
    >
      <Skeleton className={styles.field} />
      <Skeleton className={styles.field} />
      <Skeleton className={styles.field} />
    </section>
  )
}
