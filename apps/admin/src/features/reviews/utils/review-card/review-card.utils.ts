import { NAMELESS_AUTHOR } from '../../constants'
import type { ReviewCardData, StaffReview } from '../../types'

export function toStaffCard({
  authorName,
  authorEmail,
  text,
  ...review
}: StaffReview): ReviewCardData {
  const content = {
    authorName: authorName ?? NAMELESS_AUTHOR,
    authorEmail,
    text,
  }

  return { ...review, content }
}
