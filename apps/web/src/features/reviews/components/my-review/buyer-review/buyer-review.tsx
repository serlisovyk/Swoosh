'use client'

import { useState } from 'react'
import { Skeleton, toast } from '@swoosh/ui'
import { useOpen } from '@/shared/hooks'
import { useMyReviewQuery } from '../../../queries'
import type { ProductIdProps } from '../../../types'
import { ReviewWindow } from '../../review-window'
import { ReviewChoice } from '../review-choice'
import styles from './buyer-review.module.css'

export function BuyerReview({ productId }: ProductIdProps) {
  const [formKey, setFormKey] = useState(0)
  const [draftReviewId, setDraftReviewId] = useState<string | null>()

  const { isOpen, open, close } = useOpen()

  const { myReview, isLoading, refetch } = useMyReviewQuery(productId)

  if (isLoading) return <Skeleton className={styles.blank} />

  if (!myReview) return

  const reviewId = myReview.review?.id ?? null

  const finish = () => setDraftReviewId(undefined)

  function openWindow() {
    if (draftReviewId !== reviewId) setFormKey(formKey + 1)

    setDraftReviewId(reviewId)
    open()
  }

  async function showTakenReview() {
    await refetch().catch(() => {})
    finish()
    close()
    toast.error('You have already reviewed this product.')
  }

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
          onFinish={finish}
          onTaken={showTakenReview}
        />
      )}
    </>
  )
}
