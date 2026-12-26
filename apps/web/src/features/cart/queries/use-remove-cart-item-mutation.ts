import { useApolloClient, useMutation } from '@apollo/client/react'
import { RemoveCartItemDocument } from '@/shared/graphql/generated'
import { changeCart } from '../utils'

export function useRemoveCartItemMutation() {
  const client = useApolloClient()
  const [sendRemove] = useMutation(RemoveCartItemDocument)

  function removeLine(sizeId: string) {
    return changeCart(client, async () => {
      const { data } = await sendRemove({ variables: { input: { sizeId } } })

      return data?.removeCartItem
    })
  }

  return { removeLine }
}
