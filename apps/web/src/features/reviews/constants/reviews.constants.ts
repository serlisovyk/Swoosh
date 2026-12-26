import { ReviewSort, ReviewStatus } from '@/shared/graphql/generated'
import type { ReviewSortOption, ReviewsRequest } from '../types'

export const NAMELESS_AUTHOR = 'Buyer'

export const REVIEWS_PAGE_SIZE = 5

export const REVIEWS_CACHE_LIFE = { stale: 300, revalidate: 60, expire: 300 }

export const REVIEW_PHOTO_SIZES = {
  SMALL: '172px',
  LARGE: '(width >= 1200px) 902px, 100vw',
}

export const FIRST_REVIEWS_REQUEST: ReviewsRequest = {
  page: 1,
  sort: ReviewSort.NEWEST,
}

export const REVIEW_STATE_TEXTS: Record<ReviewStatus, string> = {
  [ReviewStatus.PENDING]: 'Waits for the check',
  [ReviewStatus.PUBLISHED]: 'Published',
  [ReviewStatus.REJECTED]: 'Not accepted',
}

export const REVIEW_SORT_OPTIONS: ReviewSortOption[] = [
  { value: ReviewSort.NEWEST, label: 'Newest first' },
  { value: ReviewSort.HIGHEST_RATING, label: 'Highest rating' },
  { value: ReviewSort.LOWEST_RATING, label: 'Lowest rating' },
]
