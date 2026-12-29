import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { JournalDocument, type JournalInput } from '@/shared/graphql/generated'

export function useJournalQuery(input: JournalInput) {
  const { data, previousData, loading, error, refetch } = useQuery(
    JournalDocument,
    { fetchPolicy: 'cache-and-network', variables: { input } },
  )

  const shownData = error ? undefined : (data ?? previousData)
  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return {
    journalPage: shownData?.journal,
    isLoading: loading,
    errorMessage,
    retry,
  }
}
