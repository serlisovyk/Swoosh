import { useId } from 'react'
import { Heading, Rating } from '@swoosh/ui'
import { readEnv } from '@/shared/config'
import { formatDateTime } from '@/shared/utils'
import { NAMELESS_AUTHOR } from '../../constants'
import type { ReviewCardProps } from '../../types'
import { ReviewActions } from '../review-actions'
import { ReviewPhotos } from '../review-photos'
import styles from './review-card.module.css'

export function ReviewCard({
  isChanged,
  changedRef,
  ...actions
}: ReviewCardProps) {
  const { review } = actions
  const { rating, createdAt, updatedAt, product, content, photos } = review

  const headingId = useId()
  const pendingNoteId = useId()
  const { webUrl } = readEnv()

  const isChangedSince = updatedAt !== createdAt

  return (
    <article
      ref={isChanged ? changedRef : undefined}
      tabIndex={-1}
      aria-labelledby={headingId}
      className={styles.card}
    >
      {isChanged && (
        <p role="alert" className={styles.changed}>
          This review changed while you read it. Check it again.
        </p>
      )}
      <Heading level={2} id={headingId} className={styles.product}>
        <a
          href={`${webUrl}/products/${product.slug}`}
          target="_blank"
          rel="noreferrer"
          className={styles.link}
        >
          {product.name}
        </a>
      </Heading>
      <div className={styles.meta}>
        <Rating value={rating} />
        <p>
          Written <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>
        </p>
        {isChangedSince && (
          <p>
            Changed{' '}
            <time dateTime={updatedAt}>{formatDateTime(updatedAt)}</time>
          </p>
        )}
      </div>
      {!content && <p>The author and the text are hidden from a guest.</p>}
      {content && (
        <>
          <p className={styles.author}>
            {content.authorName}
            {content.authorEmail && (
              <span className={styles.email}> {content.authorEmail}</span>
            )}
          </p>
          <p className={styles.text}>{content.text}</p>
        </>
      )}
      {photos.length > 0 && (
        <ReviewPhotos
          photos={photos}
          author={content?.authorName ?? NAMELESS_AUTHOR}
          pendingNoteId={pendingNoteId}
          onReload={actions.reload}
        />
      )}
      <ReviewActions {...actions} pendingNoteId={pendingNoteId} />
    </article>
  )
}
