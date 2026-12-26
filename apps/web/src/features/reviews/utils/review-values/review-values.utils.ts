import type { OwnReviewCardFragment } from '@/shared/graphql/generated'

export function toReviewValues({ rating, text }: OwnReviewCardFragment) {
  return { rating: String(rating), text }
}
