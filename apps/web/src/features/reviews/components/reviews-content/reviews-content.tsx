import { getFirstReviews } from '../../api'
import type { ProductReviewsProps } from '../../types'
import { ReviewCard } from '../review-card'
import { ReviewSummary } from '../review-summary'
import styles from './reviews-content.module.css'

export async function ReviewsContent({
  productId,
  rating,
}: ProductReviewsProps) {
  const reviews = await getFirstReviews(productId)

  if (!reviews) {
    return (
      <p className={styles.message} role="alert">
        Reviews could not be loaded.
      </p>
    )
  }

  if (reviews.total === 0) {
    return <p className={styles.message}>No reviews yet</p>
  }

  return (
    <div className={styles.reviews}>
      <ReviewSummary rating={rating} />
      <ul className={styles.list} aria-label="Reviews">
        {reviews.items.map((review) => (
          <li key={review.id} className={styles.item}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>
    </div>
  )
}
