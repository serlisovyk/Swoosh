import type { MouseEvent, RefCallback } from 'react'
import type {
  AdminReviewsQuery,
  ReviewStatus,
} from '@/shared/graphql/generated'
import type { FilterOption } from '@/shared/list'
import type { DECISION_OUTCOME, REVIEW_DECISION } from '../constants'

export type StaffReview = AdminReviewsQuery['adminReviews']['items'][number]

export type ReviewDecision =
  (typeof REVIEW_DECISION)[keyof typeof REVIEW_DECISION]

export type DecisionOutcome =
  (typeof DECISION_OUTCOME)[keyof typeof DECISION_OUTCOME]

export type ReloadReviews = () => Promise<StaffReview[] | undefined>

export type ReviewProduct = StaffReview['product']

export interface ReviewTab extends FilterOption {
  status: ReviewStatus
  emptyMessage: string
}

export interface ReviewContent {
  authorName: string
  authorEmail: string | undefined
  text: string
}

export interface ReviewCardData {
  id: string
  status: ReviewStatus
  version: number | undefined
  rating: number
  createdAt: string
  updatedAt: string
  product: ReviewProduct
  content: ReviewContent | undefined
}

export interface DecisionTexts {
  label: string
  done: string
}

export interface ReviewActionsProps {
  review: ReviewCardData
  reload: ReloadReviews
  onSend: () => void
  onGone: (neighbour: Element | null | undefined) => void
  onChanged: () => Promise<void>
}

export interface ReviewActionButtonProps {
  decision: ReviewDecision
  isSending: boolean
  onPress: (event: MouseEvent<HTMLButtonElement>) => void
}

export interface ReviewCardProps extends ReviewActionsProps {
  isChanged: boolean
  changedRef: RefCallback<HTMLElement>
}
