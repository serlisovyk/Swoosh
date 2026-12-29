import { ReviewStatus } from '@/shared/graphql/generated'
import type { ReviewTab } from '../types'

export const NAMELESS_AUTHOR = 'Buyer'

export const REVIEWS_PAGE_SIZE = 10

export const SKELETON_CARD_KEYS = ['first', 'second', 'third']

export const PENDING_TAB: ReviewTab = {
  value: '',
  label: 'Pending',
  status: ReviewStatus.PENDING,
  emptyMessage: 'Nothing to check',
}

export const REVIEW_TABS: ReviewTab[] = [
  PENDING_TAB,
  {
    value: 'published',
    label: 'Published',
    status: ReviewStatus.PUBLISHED,
    emptyMessage: 'No published reviews',
  },
  {
    value: 'rejected',
    label: 'Rejected',
    status: ReviewStatus.REJECTED,
    emptyMessage: 'No rejected reviews',
  },
]
