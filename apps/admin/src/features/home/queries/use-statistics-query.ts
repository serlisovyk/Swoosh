import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { StatisticsDocument } from '@/shared/graphql/generated'

export function useStatisticsQuery(days: number) {
  const { data, previousData, loading, error, refetch } = useQuery(
    StatisticsDocument,
    { fetchPolicy: 'cache-and-network', variables: { days } },
  )

  const shownData = error ? undefined : (data ?? previousData)
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    statistics: shownData?.statistics,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
