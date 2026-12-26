'use client'

import { Skeleton } from '@swoosh/ui'
import { useMyReviewQuery } from '../../../queries'
import type { ProductIdProps } from '../../../types'
import { OwnReview } from '../own-review'
import styles from './buyer-review.module.css'

export function BuyerReview({ productId }: ProductIdProps) {
  const { myReview, isLoading } = useMyReviewQuery(productId)

  if (isLoading) return <Skeleton className={styles.blank} />

  if (!myReview) return

  const { review, canReview } = myReview

  if (review) return <OwnReview productId={productId} review={review} />

  if (canReview) return

  return (
    <p className={styles.note}>
      Only buyers who received this product write reviews.
    </p>
  )
}
