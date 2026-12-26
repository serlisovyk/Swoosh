import { useApolloClient } from '@apollo/client/react'
import { ReviewsDocument } from '@/shared/graphql/generated'
import { FIRST_REVIEWS_REQUEST, REVIEWS_PAGE_SIZE } from '../constants'

export function useReloadReviews(productId: string) {
  const client = useApolloClient()

  async function reloadReviews() {
    const input = {
      productId,
      ...FIRST_REVIEWS_REQUEST,
      pageSize: REVIEWS_PAGE_SIZE,
    }

    await client
      .query({
        query: ReviewsDocument,
        variables: { input },
        fetchPolicy: 'network-only',
      })
      .catch(() => {})

    await client.refetchQueries({ include: [ReviewsDocument] }).catch(() => {})
  }

  return { reloadReviews }
}
