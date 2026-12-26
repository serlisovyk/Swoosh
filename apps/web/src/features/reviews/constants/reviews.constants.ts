import { ReviewSort } from '@/shared/graphql/generated'
import type { ReviewsRequest } from '../types'

export const NAMELESS_AUTHOR = 'Buyer'

export const REVIEWS_PAGE_SIZE = 5

export const REVIEWS_CACHE_LIFE = { stale: 300, revalidate: 60, expire: 300 }

export const FIRST_REVIEWS_REQUEST: ReviewsRequest = {
  page: 1,
  sort: ReviewSort.NEWEST,
}
