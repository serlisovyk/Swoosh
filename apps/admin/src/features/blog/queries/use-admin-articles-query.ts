import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  AdminArticlesDocument,
  type ArticlesInput,
} from '@/shared/graphql/generated'

export function useAdminArticlesQuery(input: ArticlesInput) {
  const { data, previousData, loading, error, refetch } = useQuery(
    AdminArticlesDocument,
    { fetchPolicy: 'cache-and-network', variables: { input } },
  )

  const shownData = error ? undefined : (data ?? previousData)
  const errorMessage = error && toApiFailure(error).message

  async function reload() {
    await refetch().catch(() => undefined)
  }

  return {
    articlesPage: shownData?.adminArticles,
    isLoading: loading,
    errorMessage,
    reload,
  }
}
