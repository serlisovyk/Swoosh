import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { CategoriesDocument } from '@/shared/graphql/generated'

export function useCategoriesQuery() {
  const { data, loading, error, refetch } = useQuery(CategoriesDocument, {
    fetchPolicy: 'cache-and-network',
  })

  const shownData = error ? undefined : data
  const errorMessage = error && toApiFailure(error).message
  const categories = shownData?.categories ?? []
  const isEmpty = !loading && shownData?.categories.length === 0

  async function reload() {
    await refetch().catch(() => undefined)
  }

  return { categories, isLoading: loading, isEmpty, errorMessage, reload }
}
