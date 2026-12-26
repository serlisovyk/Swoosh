import { formatDate } from '@swoosh/shared'
import { Rating } from '@swoosh/ui'
import { NAMELESS_AUTHOR } from '../../constants'
import type { ReviewCardProps } from '../../types'
import { ReviewPhoto } from '../review-photo'
import styles from './review-card.module.css'

export function ReviewCard({ review }: ReviewCardProps) {
  const { authorName, rating, createdAt, text, photos } = review

  const author = authorName ?? NAMELESS_AUTHOR

  return (
    <article className={styles.review}>
      <p className={styles.author}>{author}</p>
      <div className={styles.meta}>
        <Rating value={rating} />
        <time className={styles.date} dateTime={createdAt}>
          {formatDate(createdAt)}
        </time>
      </div>
      <p className={styles.text}>{text}</p>
      {photos.length > 0 && (
        <div className={styles.photos}>
          {photos.map((photo, index) => (
            <ReviewPhoto
              key={photo.sizes[0]?.url}
              photo={photo}
              alt={`Photo ${index + 1} of the review by ${author}`}
            />
          ))}
        </div>
      )}
    </article>
  )
}
