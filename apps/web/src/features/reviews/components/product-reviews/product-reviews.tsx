import { Suspense } from 'react'
import { Skeleton } from '@swoosh/ui'
import type { ProductReviewsProps } from '../../types'
import { ReviewsContent } from '../reviews-content'
import styles from './product-reviews.module.css'

export function ProductReviews({ productId, rating }: ProductReviewsProps) {
  return (
    <Suspense fallback={<Skeleton className={styles.skeleton} />}>
      <ReviewsContent productId={productId} rating={rating} />
    </Suspense>
  )
}
