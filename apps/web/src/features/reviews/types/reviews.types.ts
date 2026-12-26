import type { ReviewSort } from '@/shared/graphql/generated'

export interface ReviewsRequest {
  page: number
  sort: ReviewSort
}
