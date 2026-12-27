import { cacheLife } from 'next/cache'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { ReviewsDocument } from '@/shared/graphql/generated'
import {
  FIRST_REVIEWS_REQUEST,
  REVIEWS_CACHE_LIFE,
  REVIEWS_PAGE_SIZE,
} from '../../constants'

async function readFirstReviews(productId: string) {
  'use cache'

  cacheLife(REVIEWS_CACHE_LIFE)

  const { data } = await queryForCache({
    query: ReviewsDocument,
    variables: {
      input: {
        productId,
        ...FIRST_REVIEWS_REQUEST,
        pageSize: REVIEWS_PAGE_SIZE,
      },
    },
  })

  return data?.reviews
}

export async function getFirstReviews(productId: string) {
  return readOrNothing(() => readFirstReviews(productId))
}
