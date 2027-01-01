import { PhotoState, ReviewStatus } from '@/shared/graphql/generated'
import type { DecisionTexts, ReviewDecision, ReviewTab } from '../types'

export const NAMELESS_AUTHOR = 'Buyer'

export const GUEST_REASON_ID = 'guest-review-reason'

export const LARGE_PHOTO_SIZES = '(width >= 1200px) 902px, 100vw'

export const REVIEWS_PAGE_SIZE = 10

export const REVIEW_DECISION = {
  PUBLISH: 'PUBLISH',
  REJECT: 'REJECT',
} as const

export const DECISION_OUTCOME = {
  DECIDED: 'DECIDED',
  CHANGED: 'CHANGED',
  FAILED: 'FAILED',
} as const

export const DECISION_TEXTS: Record<ReviewDecision, DecisionTexts> = {
  [REVIEW_DECISION.PUBLISH]: { label: 'Publish', done: 'Review published' },
  [REVIEW_DECISION.REJECT]: { label: 'Reject', done: 'Review rejected' },
}

export const DECISIONS_BY_STATUS = {
  [ReviewStatus.PENDING]: [REVIEW_DECISION.PUBLISH, REVIEW_DECISION.REJECT],
  [ReviewStatus.PUBLISHED]: [REVIEW_DECISION.REJECT],
  [ReviewStatus.REJECTED]: [REVIEW_DECISION.PUBLISH],
}

export const UNREADY_PHOTO_TEXTS: Record<PhotoState, string> = {
  [PhotoState.PENDING]: 'Processing',
  [PhotoState.READY]: 'Not loaded',
  [PhotoState.FAILED]: 'Failed',
}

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
