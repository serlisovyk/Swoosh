import { useApolloClient } from '@apollo/client/react'
import { AdminProductDocument } from '@/shared/graphql/generated'

export function useLoadProduct() {
  const client = useApolloClient()

  async function loadProduct(id: string) {
    const { data } = await client.query({
      query: AdminProductDocument,
      variables: { id },
      fetchPolicy: 'network-only',
    })

    return data?.adminProduct
  }

  return { loadProduct }
}
