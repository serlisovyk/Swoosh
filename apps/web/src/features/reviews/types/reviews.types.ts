import type {
  OwnReviewCardFragment,
  ProductQuery,
  ReviewCardFragment,
  ReviewSort,
  ReviewsQuery,
} from '@/shared/graphql/generated'

export type ProductRating = ProductQuery['product']['rating']

export type ReviewsPage = ReviewsQuery['reviews']

export interface ReviewsRequest {
  page: number
  sort: ReviewSort
}

export interface ReviewSortOption {
  value: ReviewSort
  label: string
}

export interface ProductIdProps {
  productId: string
}

export interface ProductReviewsProps extends ProductIdProps {
  rating: ProductRating
}

export interface OwnReviewProps extends ProductIdProps {
  review: OwnReviewCardFragment
}

export interface OwnReviewPhotoProps {
  photo: OwnReviewCardFragment['photos'][number]
  number: number
}

export interface QuestionDialogProps {
  title: string
  confirmLabel: string
  cancelLabel: string
  isOpen: boolean
  isLoading?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

export interface ReviewSummaryProps {
  rating: ProductRating
}

export interface BreakdownRowProps {
  stars: number
  count: number
  total: number
}

export interface ReviewListProps extends ProductIdProps {
  firstPage: ReviewsPage
}

export interface ReviewCardProps {
  review: ReviewCardFragment
}

export interface ReviewPhotoProps {
  photo: Pick<ReviewCardFragment['photos'][number], 'sizes'>
  alt: string
}
