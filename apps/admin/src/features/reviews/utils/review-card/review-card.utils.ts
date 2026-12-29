import { NAMELESS_AUTHOR } from '../../constants'
import type { ReviewCardData, StaffReview } from '../../types'

export function toStaffCard({
  authorName,
  authorEmail,
  text,
  photos,
  ...review
}: StaffReview): ReviewCardData {
  const content = {
    authorName: authorName ?? NAMELESS_AUTHOR,
    authorEmail,
    text,
  }

  const cardPhotos = photos.map(({ fileId, state, sizes }) => ({
    id: fileId,
    state,
    sizes,
  }))

  return { ...review, content, photos: cardPhotos }
}
