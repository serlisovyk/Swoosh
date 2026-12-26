import { Rating } from '@swoosh/ui'
import { formatReviewCount } from '../../utils'
import type { ReviewSummaryProps } from '../../types'
import { BreakdownRow } from './breakdown-row'
import styles from './review-summary.module.css'

export function ReviewSummary({ rating }: ReviewSummaryProps) {
  const { average, count, breakdown } = rating

  if (average === null) return

  return (
    <div className={styles.summary}>
      <div className={styles.mean}>
        <p className={styles.average}>{average}</p>
        <Rating value={average} />
        <p>{formatReviewCount(count)}</p>
      </div>
      <ul className={styles.breakdown} aria-label="Reviews by rating">
        {breakdown.map((row) => (
          <BreakdownRow
            key={row.rating}
            stars={row.rating}
            count={row.count}
            total={count}
          />
        ))}
      </ul>
    </div>
  )
}
