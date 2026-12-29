import type {
  AdminReviewsQuery,
  ReviewStatus,
} from '@/shared/graphql/generated'
import type { FilterOption } from '@/shared/list'

export type StaffReview = AdminReviewsQuery['adminReviews']['items'][number]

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

export interface ReviewCardProps {
  review: ReviewCardData
}
