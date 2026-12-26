import { useApolloClient, useMutation } from '@apollo/client/react'
import {
  AddFavoritesDocument,
  FavoriteProductIdsDocument,
} from '@/shared/graphql/generated'
import { readGuestFavorites, writeGuestFavorites } from '../utils'

export function useAddGuestFavoritesMutation() {
  const client = useApolloClient()
  const [sendAdd] = useMutation(AddFavoritesDocument)

  async function addGuestFavorites() {
    const productIds = readGuestFavorites()

    if (productIds.length === 0) return

    try {
      await sendAdd({ variables: { input: { productIds } } })
    } catch {
      return
    }

    client.cache.evict({ fieldName: 'favorites' })

    await client
      .query({
        query: FavoriteProductIdsDocument,
        fetchPolicy: 'network-only',
        context: { queryDeduplication: false },
      })
      .catch(() => {})

    const laterIds = readGuestFavorites().filter(
      (id) => !productIds.includes(id),
    )

    writeGuestFavorites(laterIds)
  }

  return { addGuestFavorites }
}
