import { Skeleton } from '@swoosh/ui'
import { SKELETON_LINE_KEYS } from '../../constants'
import styles from './cart-skeleton.module.css'

export function CartSkeleton() {
  return (
    <section
      className={styles.skeleton}
      aria-label="Loading cart"
      aria-busy="true"
    >
      {SKELETON_LINE_KEYS.map((key) => (
        <Skeleton key={key} className={styles.line} />
      ))}
    </section>
  )
}
