import type {
  ProductQuery,
  ReviewCardFragment,
  ReviewSort,
} from '@/shared/graphql/generated'

export type ProductRating = ProductQuery['product']['rating']

export interface ReviewsRequest {
  page: number
  sort: ReviewSort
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

export interface ReviewCardProps {
  review: ReviewCardFragment
}
