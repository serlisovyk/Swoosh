import { useQuery } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import { MyAddressDocument } from '@/shared/graphql/generated'
import { pickFilledAddress } from '../utils'

export function useMyAddressQuery(isLoggedIn = true) {
  const { data, error, refetch } = useQuery(MyAddressDocument, {
    ssr: false,
    fetchPolicy: isLoggedIn ? 'cache-first' : 'cache-only',
  })

  const address = pickFilledAddress(data?.myAddress)
  const errorMessage = error && toApiFailure(error).message
  const isLoading = isLoggedIn && !data && !errorMessage

  async function retry() {
    await refetch().catch(() => {})
  }

  return { address, isLoading, errorMessage, retry }
}
