'use client'

import { useState } from 'react'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { Dialog } from '@swoosh/ui'
import { useOpen } from '@/shared/hooks'
import { useSendReviewMutation } from '../../queries'
import type { ReviewValues, ReviewWindowProps } from '../../types'
import { QuestionDialog } from '../question-dialog'
import { ReviewForm } from './review-form'
import { SendingCover } from './sending-cover'
import { SentTitle } from './sent-title'
import styles from './review-window.module.css'

export function ReviewWindow({
  productId,
  review,
  isOpen,
  onClose,
  onTaken,
}: ReviewWindowProps) {
  const [isChanged, setIsChanged] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const { isOpen: isAsking, open: ask, close: keepWriting } = useOpen()

  const { sendReview } = useSendReviewMutation(productId)

  const title = review ? 'Edit your review' : 'Leave a review'

  function handleCloseRequest() {
    if (isSending) return

    if (isChanged && !isSent) {
      ask()

      return
    }

    onClose()
  }

  function discard() {
    keepWriting()
    onClose()
  }

  async function send({ rating, text }: ReviewValues) {
    setIsSending(true)

    const input = { rating: Number(rating), text }
    const failure = await sendReview(input, review)

    if (failure?.fields?.productId === FIELD_ERROR_CODE.TAKEN) {
      await onTaken()

      return
    }

    setIsSending(false)

    if (!failure) setIsSent(true)

    return failure
  }

  return (
    <>
      <QuestionDialog
        title="Discard the review?"
        confirmLabel="Discard"
        cancelLabel="Keep writing"
        isOpen={isAsking}
        onConfirm={discard}
        onCancel={keepWriting}
      />
      <Dialog
        title={isSent ? <SentTitle /> : title}
        isOpen={isOpen}
        onClose={onClose}
        onCloseRequest={handleCloseRequest}
      >
        {isSent ? (
          <output className={styles.sent}>
            Thank you! Your review will appear after the check.
          </output>
        ) : (
          <div inert={isSending} onChange={() => setIsChanged(true)}>
            <ReviewForm review={review} onSubmit={send} />
          </div>
        )}
        {isSending && <SendingCover message="Sending your review" />}
      </Dialog>
    </>
  )
}
