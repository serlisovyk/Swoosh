import type { ApolloClient } from '@apollo/client'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { FavoriteProductIdsDocument } from '@/shared/graphql/generated'
import type { FavoriteChange } from '../../types'

const choices = new Map<string, boolean>()

function showFavorite(
  client: ApolloClient,
  productId: string,
  isFavorite: boolean,
) {
  client.cache.updateQuery({ query: FavoriteProductIdsDocument }, (cached) => {
    if (!cached) return

    const { favoriteProductIds } = cached

    if (favoriteProductIds.includes(productId) === isFavorite) return

    const otherIds = favoriteProductIds.filter((id) => id !== productId)

    return {
      favoriteProductIds: isFavorite ? [productId, ...otherIds] : otherIds,
    }
  })
}

async function sendChoices({ client, productId, send }: FavoriteChange) {
  let isSaved: boolean | undefined

  try {
    const { data } = await client.query({ query: FavoriteProductIdsDocument })

    isSaved = Boolean(data?.favoriteProductIds.includes(productId))

    let isChosen = Boolean(choices.get(productId))

    while (isChosen !== isSaved) {
      showFavorite(client, productId, isChosen)
      await send(isChosen)
      isSaved = isChosen
      isChosen = Boolean(choices.get(productId))
    }
  } catch (error) {
    toast.error(toApiFailure(error).message)

    if (isSaved !== undefined) showFavorite(client, productId, isSaved)
  }
}

export async function changeFavorite(
  change: FavoriteChange,
  isFavorite: boolean,
) {
  const { client, productId } = change

  const isSending = choices.has(productId)

  choices.set(productId, isFavorite)

  if (isSending) {
    showFavorite(client, productId, isFavorite)

    return
  }

  await sendChoices(change)
  choices.delete(productId)
}
