import { useApolloClient, useMutation } from '@apollo/client/react'
import {
  AddFavoritesDocument,
  RemoveFavoriteDocument,
} from '@/shared/graphql/generated'
import { changeFavorite } from '../utils'

export function useChangeFavoriteMutation() {
  const client = useApolloClient()
  const [sendAdd] = useMutation(AddFavoritesDocument)
  const [sendRemove] = useMutation(RemoveFavoriteDocument)

  function changeSavedFavorite(productId: string, isFavorite: boolean) {
    async function send(isAdded: boolean) {
      if (isAdded) {
        await sendAdd({ variables: { input: { productIds: [productId] } } })
      } else {
        await sendRemove({ variables: { id: productId } })
      }

      client.cache.evict({ fieldName: 'favorites' })
    }

    return changeFavorite({ client, productId, send }, isFavorite)
  }

  return { changeSavedFavorite }
}
