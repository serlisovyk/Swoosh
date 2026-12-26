import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { CartDocument } from '@/shared/graphql/generated'

export function useCartQuery() {
  const { data, error, refetch } = useQuery(CartDocument, { ssr: false })

  const errorMessage = error && toApiFailure(error).message

  async function retry() {
    await refetch().catch(() => {})
  }

  return { cart: data?.cart, errorMessage, retry }
}
