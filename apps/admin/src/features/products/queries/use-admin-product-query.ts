import { useQuery } from '@apollo/client/react'
import { AdminProductDocument } from '@/shared/graphql/generated'

export function useAdminProductQuery(id: string) {
  const { data, error, refetch } = useQuery(AdminProductDocument, {
    fetchPolicy: 'network-only',
    nextFetchPolicy: 'cache-first',
    variables: { id },
  })

  async function retry() {
    await refetch().catch(() => {})
  }

  return { product: data?.adminProduct, error, retry }
}
