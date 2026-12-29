import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  GuestReviewsDocument,
  type GuestReviewsInput,
} from '@/shared/graphql/generated'

export function useGuestReviewsQuery(
  input: GuestReviewsInput,
  isGuest: boolean,
) {
  const { data, loading, error, refetch } = useQuery(
    GuestReviewsDocument,
    isGuest
      ? { fetchPolicy: 'cache-and-network', variables: { input } }
      : skipToken,
  )

  const shownData = error ? undefined : data
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    const answer = await refetch().catch(() => undefined)

    return answer?.data?.guestReviews.items
  }

  return {
    reviewsPage: shownData?.guestReviews,
    isLoading: loading,
    errorMessage,
    reload,
  }
}
