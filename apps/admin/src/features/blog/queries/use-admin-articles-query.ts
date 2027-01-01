import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  AdminArticlesDocument,
  type ArticlesInput,
} from '@/shared/graphql/generated'
import { toShownData } from '@/shared/utils'

export function useAdminArticlesQuery(input: ArticlesInput) {
  const { data, previousData, loading, error, refetch } = useQuery(
    AdminArticlesDocument,
    { fetchPolicy: 'cache-and-network', variables: { input } },
  )

  const shownData = toShownData(data, previousData, error)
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
