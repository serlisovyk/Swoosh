import { Icon } from '@ui/components/icon'
import { clamp } from '@ui/utils'
import type { RatingStarProps } from '@ui/types'
import styles from '../rating.module.css'

export function RatingStar({ star, rating }: RatingStarProps) {
  const share = clamp(rating - star + 1, 0, 1)

  return (
    <span className={styles.star} aria-hidden="true">
      <Icon name="star" />
      <span
        className={styles.share}
        style={{ width: `${Math.round(share * 100)}%` }}
      >
        <Icon name="star" isFilled />
      </span>
    </span>
  )
}
