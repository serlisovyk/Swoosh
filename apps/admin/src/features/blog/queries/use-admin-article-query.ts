import { useQuery } from '@apollo/client/react'
import { AdminArticleDocument } from '@/shared/graphql/generated'

export function useAdminArticleQuery(id: string) {
  const { data, error, refetch } = useQuery(AdminArticleDocument, {
    fetchPolicy: 'network-only',
    nextFetchPolicy: 'cache-first',
    variables: { id },
  })

  async function retry() {
    await refetch().catch(() => {})
  }

  return { article: data?.adminArticle, error, retry }
}
