import type { MouseEvent, RefCallback } from 'react'
import type {
  AdminReviewsQuery,
  GuestReviewsQuery,
  PhotoState,
  ReviewStatus,
} from '@/shared/graphql/generated'
import type { FilterOption } from '@/shared/list'
import type { DECISION_OUTCOME, REVIEW_DECISION } from '../constants'

export type StaffReview = AdminReviewsQuery['adminReviews']['items'][number]

export type ReviewDecision =
  (typeof REVIEW_DECISION)[keyof typeof REVIEW_DECISION]

export type DecisionOutcome =
  (typeof DECISION_OUTCOME)[keyof typeof DECISION_OUTCOME]

export type ReloadReviews = () => Promise<
  StaffReview[] | GuestReview[] | undefined
>

export type GuestReview = GuestReviewsQuery['guestReviews']['items'][number]

export type ReviewProduct = StaffReview['product']

export type PhotoCopy = StaffReview['photos'][number]['sizes'][number]

export type ReviewDecisionParts = Pick<
  ReviewActionsProps,
  'reload' | 'onSend' | 'onGone' | 'onChanged'
>

export interface ReviewTab extends FilterOption {
  status: ReviewStatus
  emptyMessage: string
}

export interface CardPhoto {
  id: string
  state: PhotoState
  sizes: PhotoCopy[]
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
  photos: CardPhoto[]
}

export interface DecisionTexts {
  label: string
  done: string
}

export interface ReviewPhotosProps {
  photos: CardPhoto[]
  author: string
  pendingNoteId: string
  onReload: ReloadReviews
}

export interface ReviewPhotoProps {
  photo: CardPhoto
  number: number
  author: string
  onReload: ReloadReviews
}

export interface ReviewActionsProps {
  review: ReviewCardData
  pendingNoteId: string
  reload: ReloadReviews
  onSend: () => void
  onGone: (neighbour: Element | null | undefined) => void
  onChanged: () => Promise<void>
}

export interface ReviewActionButtonProps {
  decision: ReviewDecision
  isSending: boolean
  hasPendingPhoto: boolean
  pendingNoteId: string
  onPress: (event: MouseEvent<HTMLButtonElement>) => void
}

export interface ReviewCardProps extends Omit<
  ReviewActionsProps,
  'pendingNoteId'
> {
  isChanged: boolean
  changedRef: RefCallback<HTMLElement>
}
