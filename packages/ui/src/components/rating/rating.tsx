import { Icon } from '@ui/components/icon'
import { joinClassNames } from '@ui/utils'
import { STARS } from '@ui/constants'
import type { RatingProps } from '@ui/types'
import styles from './rating.module.css'

export function Rating({ value, className }: RatingProps) {
  const rounded =
    Math.round(Math.min(Math.max(value, 0), STARS.length) * 10) / 10

  return (
    <span className={joinClassNames(styles.rating, className)}>
      <span className={styles.name}>
        Rated {rounded} out of {STARS.length}
      </span>
      {STARS.map((star) => {
        const share = Math.min(Math.max(rounded - star + 1, 0), 1)

        return (
          <span key={star} className={styles.star} aria-hidden="true">
            <Icon name="star" />
            <span
              className={styles.share}
              style={{ width: `${Math.round(share * 100)}%` }}
            >
              <Icon name="star" isFilled />
            </span>
          </span>
        )
      })}
    </span>
  )
}
