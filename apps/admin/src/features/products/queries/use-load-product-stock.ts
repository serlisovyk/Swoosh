import { useApolloClient } from '@apollo/client/react'
import { ProductStockDocument } from '@/shared/graphql/generated'

export function useLoadProductStock() {
  const client = useApolloClient()

  async function loadProductStock(id: string) {
    try {
      await client.query({
        query: ProductStockDocument,
        variables: { id },
        fetchPolicy: 'network-only',
      })
    } catch {
      return false
    }

    return true
  }

  return { loadProductStock }
}
