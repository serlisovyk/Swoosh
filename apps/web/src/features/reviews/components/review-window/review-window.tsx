'use client'

import { Dialog } from '@swoosh/ui'
import { QuestionDialog } from '@/shared/components'
import { useReviewWindow } from '../../hooks'
import type { ReviewWindowProps } from '../../types'
import { PhotoPicker } from './photo-picker'
import { ReviewForm } from './review-form'
import { SendingCover } from './sending-cover'
import { SentTitle } from './sent-title'
import styles from './review-window.module.css'

export function ReviewWindow(props: ReviewWindowProps) {
  const { review, isOpen } = props

  const {
    photos,
    refusals,
    uploadProgress,
    isAsking,
    isSending,
    isSent,
    markChanged,
    closeWindow,
    requestClose,
    keepWriting,
    discard,
    add,
    remove,
    send,
  } = useReviewWindow(props)

  const title = review ? 'Edit your review' : 'Leave a review'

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
        onClose={closeWindow}
        onCloseRequest={requestClose}
      >
        {isSent ? (
          <output className={styles.sent}>
            Thank you! Your review will appear after the check.
          </output>
        ) : (
          <div inert={isSending} onChange={markChanged}>
            <ReviewForm
              review={review}
              photoPicker={
                <PhotoPicker
                  photos={photos}
                  refusals={refusals}
                  onAdd={add}
                  onRemove={remove}
                />
              }
              onSubmit={send}
            />
          </div>
        )}
        {isSending && (
          <SendingCover message={uploadProgress ?? 'Sending your review'} />
        )}
      </Dialog>
    </>
  )
}
