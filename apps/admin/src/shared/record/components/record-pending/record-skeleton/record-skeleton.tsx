import { Skeleton } from '@swoosh/ui'
import { SKELETON_BOX_KEYS } from '../../../constants'
import styles from './record-skeleton.module.css'

export function RecordSkeleton() {
  return (
    <section className={styles.skeleton} aria-label="Loading" aria-busy="true">
      {SKELETON_BOX_KEYS.map((key) => (
        <Skeleton key={key} className={styles.box} />
      ))}
    </section>
  )
}
