import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { PageTitlesDocument } from '@/shared/graphql/generated'

export function usePageTitlesQuery() {
  const { data, loading, error, refetch } = useQuery(PageTitlesDocument, {
    fetchPolicy: 'network-only',
  })

  const pageTitles = data?.pageTitles
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => undefined)
  }

  return { pageTitles, isLoading: loading, errorMessage, reload }
}
