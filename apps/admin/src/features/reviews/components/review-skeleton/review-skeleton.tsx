import { Skeleton } from '@swoosh/ui'
import { SKELETON_CARD_KEYS } from '../../constants'
import styles from './review-skeleton.module.css'

export function ReviewSkeleton() {
  return (
    <section className={styles.skeleton} aria-label="Loading" aria-busy="true">
      {SKELETON_CARD_KEYS.map((key) => (
        <Skeleton key={key} className={styles.card} />
      ))}
    </section>
  )
}
