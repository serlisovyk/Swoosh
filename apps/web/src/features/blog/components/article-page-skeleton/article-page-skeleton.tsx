import { Skeleton } from '@swoosh/ui'
import styles from './article-page-skeleton.module.css'

export function ArticlePageSkeleton() {
  return (
    <section
      className={styles.skeleton}
      aria-label="Loading article"
      aria-busy="true"
    >
      <Skeleton className={styles.title} />
      <Skeleton className={styles.facts} />
      <Skeleton className={styles.cover} />
      <Skeleton className={styles.text} />
    </section>
  )
}
