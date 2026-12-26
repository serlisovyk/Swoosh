import { visuallyHidden } from '@/shared/styles'
import type { OwnReviewPhotoProps } from '../../../../types'
import { ReviewPhoto } from '../../../review-photo'
import styles from './own-review-photo.module.css'

export function OwnReviewPhoto({ photo, number }: OwnReviewPhotoProps) {
  if (photo.sizes.length > 0) {
    return <ReviewPhoto photo={photo} alt={`Photo ${number} of your review`} />
  }

  return (
    <span className={styles.blank}>
      <span className={visuallyHidden.hidden}>
        Photo {number} has no picture yet
      </span>
    </span>
  )
}
