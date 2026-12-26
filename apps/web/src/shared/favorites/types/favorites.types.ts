import type { ApolloClient } from '@apollo/client'

export interface FavoriteChange {
  client: ApolloClient
  productId: string
  send: (isFavorite: boolean) => Promise<unknown>
}
