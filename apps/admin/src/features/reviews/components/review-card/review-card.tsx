import { useId } from 'react'
import { Heading, Rating } from '@swoosh/ui'
import { readEnv } from '@/shared/config'
import { formatDateTime } from '@/shared/utils'
import type { ReviewCardProps } from '../../types'
import styles from './review-card.module.css'

export function ReviewCard({ review }: ReviewCardProps) {
  const { rating, createdAt, updatedAt, product, content } = review

  const headingId = useId()
  const { webUrl } = readEnv()

  const isChangedSince = updatedAt !== createdAt

  return (
    <article tabIndex={-1} aria-labelledby={headingId} className={styles.card}>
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
    </article>
  )
}
