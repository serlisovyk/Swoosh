import { useApolloClient } from '@apollo/client/react'
import { AdminArticleDocument } from '@/shared/graphql/generated'

export function useLoadArticle() {
  const client = useApolloClient()

  async function loadArticle(id: string) {
    const { data } = await client.query({
      query: AdminArticleDocument,
      variables: { id },
      fetchPolicy: 'network-only',
    })

    return data?.adminArticle
  }

  return { loadArticle }
}
