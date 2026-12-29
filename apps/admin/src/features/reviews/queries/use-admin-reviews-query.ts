import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  AdminReviewsDocument,
  type AdminReviewsInput,
} from '@/shared/graphql/generated'

export function useAdminReviewsQuery(input: AdminReviewsInput) {
  const { data, loading, error, refetch } = useQuery(AdminReviewsDocument, {
    fetchPolicy: 'cache-and-network',
    variables: { input },
  })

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
