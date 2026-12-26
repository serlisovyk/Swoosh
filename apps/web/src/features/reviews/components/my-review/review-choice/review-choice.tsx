import { Button } from '@swoosh/ui'
import type { ReviewChoiceProps } from '../../../types'
import { OwnReview } from '../own-review'
import styles from './review-choice.module.css'

export function ReviewChoice({
  productId,
  myReview,
  onWrite,
}: ReviewChoiceProps) {
  const { review, canReview } = myReview

  if (review) {
    return <OwnReview productId={productId} review={review} onEdit={onWrite} />
  }

  if (canReview) {
    return (
      <Button variant="outline" className={styles.leave} onClick={onWrite}>
        Leave a review
      </Button>
    )
  }

  return (
    <p className={styles.note}>
      Only buyers who received this product write reviews.
    </p>
  )
}
