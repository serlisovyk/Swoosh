import type {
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

export interface ProductReviewsProps {
  productId: string
  rating: ProductRating
}

export interface ReviewSummaryProps {
  rating: ProductRating
}

export interface BreakdownRowProps {
  stars: number
  count: number
  total: number
}

export interface ReviewListProps {
  productId: string
  firstPage: ReviewsPage
}

export interface ReviewsFailedProps {
  message: string
  onRetry: () => Promise<void>
}

export interface ReviewCardProps {
  review: ReviewCardFragment
}

export interface ReviewPhotoProps {
  photo: ReviewCardFragment['photos'][number]
  alt: string
}
