import { useState } from 'react'
import { toast, useOpen } from '@swoosh/ui'
import { useMyReviewQuery } from '../queries'

export function useReviewDraft(productId: string) {
  const [formKey, setFormKey] = useState(0)
  const [draftReviewId, setDraftReviewId] = useState<string | null>()

  const { isOpen, open, close } = useOpen()

  const { myReview, isLoading, refetch } = useMyReviewQuery(productId)

  const reviewId = myReview?.review?.id ?? null

  const finishDraft = () => setDraftReviewId(undefined)

  function openWindow() {
    if (draftReviewId !== reviewId) setFormKey(formKey + 1)

    setDraftReviewId(reviewId)
    open()
  }

  async function showTakenReview() {
    await refetch().catch(() => {})
    finishDraft()
    close()
    toast.error('You have already reviewed this product.')
  }

  return {
    myReview,
    isLoading,
    formKey,
    isOpen,
    openWindow,
    close,
    finishDraft,
    showTakenReview,
  }
}
