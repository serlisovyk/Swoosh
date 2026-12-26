import { Suspense } from 'react'
import { Skeleton } from '@swoosh/ui'
import type { ProductReviewsProps } from '../../types'
import { MyReview } from '../my-review'
import { ReviewsContent } from '../reviews-content'
import styles from './product-reviews.module.css'

export function ProductReviews({ productId, rating }: ProductReviewsProps) {
  return (
    <div className={styles.reviews}>
      <Suspense fallback={<Skeleton className={styles.skeleton} />}>
        <ReviewsContent productId={productId} rating={rating} />
      </Suspense>
      <MyReview productId={productId} />
    </div>
  )
}
