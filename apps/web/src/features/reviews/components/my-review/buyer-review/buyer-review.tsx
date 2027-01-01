'use client'

import { Skeleton } from '@swoosh/ui'
import { useReviewDraft } from '../../../hooks'
import type { ProductIdProps } from '../../../types'
import { ReviewWindow } from '../../review-window'
import { ReviewChoice } from '../review-choice'
import styles from './buyer-review.module.css'

export function BuyerReview({ productId }: ProductIdProps) {
  const {
    myReview,
    isLoading,
    formKey,
    isOpen,
    openWindow,
    close,
    finishDraft,
    showTakenReview,
  } = useReviewDraft(productId)

  if (isLoading) return <Skeleton className={styles.blank} />

  if (!myReview) return

  return (
    <>
      <ReviewChoice
        productId={productId}
        myReview={myReview}
        onWrite={openWindow}
      />
      {formKey > 0 && (
        <ReviewWindow
          key={formKey}
          productId={productId}
          review={myReview.review ?? undefined}
          isOpen={isOpen}
          onClose={close}
          onFinish={finishDraft}
          onTaken={showTakenReview}
        />
      )}
    </>
  )
}
