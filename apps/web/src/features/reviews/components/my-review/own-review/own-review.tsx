'use client'

import { formatDate } from '@swoosh/shared'
import { Button, Heading, Rating } from '@swoosh/ui'
import { useOpen } from '@/shared/hooks'
import { useDeleteReviewMutation } from '../../../queries'
import { REVIEW_STATE_TEXTS } from '../../../constants'
import type { OwnReviewProps } from '../../../types'
import { QuestionDialog } from '../../question-dialog'
import { OwnReviewPhoto } from './own-review-photo'
import styles from './own-review.module.css'

export function OwnReview({ productId, review, onEdit }: OwnReviewProps) {
  const { rating, text, status, createdAt, photos } = review

  const { isOpen, open, close } = useOpen()

  const { deleteReview, isDeleting } = useDeleteReviewMutation(productId)

  async function handleDelete() {
    await deleteReview(review)
    close()
  }

  return (
    <article className={styles.review}>
      <Heading level={3} className={styles.title}>
        Your review
      </Heading>
      <div className={styles.meta}>
        <Rating value={rating} />
        <time className={styles.date} dateTime={createdAt}>
          {formatDate(createdAt)}
        </time>
        <span className={styles.state}>{REVIEW_STATE_TEXTS[status]}</span>
      </div>
      <p className={styles.text}>{text}</p>
      {photos.length > 0 && (
        <div className={styles.photos}>
          {photos.map((photo, index) => (
            <OwnReviewPhoto
              key={photo.fileId}
              photo={photo}
              number={index + 1}
            />
          ))}
        </div>
      )}
      <div className={styles.actions}>
        <Button variant="outline" onClick={onEdit}>
          Edit
        </Button>
        <Button variant="outline" onClick={open}>
          Delete
        </Button>
      </div>
      <QuestionDialog
        title="Delete the review?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isOpen={isOpen}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={close}
      />
    </article>
  )
}
