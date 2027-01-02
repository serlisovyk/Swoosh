import { joinClassNames } from '@ui/utils'
import { STARS } from '@ui/constants'
import type { RatingProps } from '@ui/types'
import { RatingStar } from './rating-star'
import styles from './rating.module.css'

export function Rating({ value, className }: RatingProps) {
  const rounded =
    Math.round(Math.min(Math.max(value, 0), STARS.length) * 10) / 10

  return (
    <span className={joinClassNames(styles.rating, className)}>
      <span className={styles.name}>
        Rated {rounded} out of {STARS.length}
      </span>
      {STARS.map((star) => (
        <RatingStar key={star} star={star} rating={rounded} />
      ))}
    </span>
  )
}
