import { getFirstReviews } from '../../api'
import type { ProductReviewsProps } from '../../types'
import { ReviewList } from '../review-list'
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
      <ReviewList productId={productId} firstPage={reviews} />
    </div>
  )
}
