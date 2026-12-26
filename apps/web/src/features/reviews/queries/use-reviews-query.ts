import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { ReviewsDocument, type ReviewsInput } from '@/shared/graphql/generated'

export function useReviewsQuery(input: ReviewsInput, isReadOnServer: boolean) {
  const { data, previousData, loading, error, refetch } = useQuery(
    ReviewsDocument,
    {
      ssr: false,
      fetchPolicy: isReadOnServer ? 'cache-only' : 'cache-and-network',
      variables: { input },
    },
  )

  const shownData = data ?? previousData
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    reviewsPage: shownData?.reviews,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
