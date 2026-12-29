import { skipToken, useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  AdminReviewsDocument,
  type AdminReviewsInput,
} from '@/shared/graphql/generated'

export function useAdminReviewsQuery(
  input: AdminReviewsInput,
  isStaff: boolean,
) {
  const { data, loading, error, refetch } = useQuery(
    AdminReviewsDocument,
    isStaff
      ? { fetchPolicy: 'cache-and-network', variables: { input } }
      : skipToken,
  )

  const shownData = error ? undefined : data
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    const answer = await refetch().catch(() => undefined)

    return answer?.data?.adminReviews.items
  }

  return {
    reviewsPage: shownData?.adminReviews,
    isLoading: loading,
    errorMessage,
    reload,
  }
}
