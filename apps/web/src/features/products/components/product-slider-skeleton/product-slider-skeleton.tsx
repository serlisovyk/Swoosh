import { Skeleton } from '@swoosh/ui'
import { SKELETON_SLIDE_KEYS } from '../../constants'
import type { ProductSliderSkeletonProps } from '../../types'
import sectionStyles from '../../styles/slider-section.module.css'
import styles from './product-slider-skeleton.module.css'

export function ProductSliderSkeleton({
  isWide = false,
}: ProductSliderSkeletonProps) {
  const className = isWide ? `${styles.row} ${styles.wide}` : styles.row

  return (
    <div className={sectionStyles.section}>
      <div className={sectionStyles.content}>
        <Skeleton className={styles.heading} />
        <ul
          className={className}
          aria-label="Loading products"
          aria-busy="true"
        >
          {SKELETON_SLIDE_KEYS.map((key) => (
            <li key={key}>
              <Skeleton className={styles.card} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
