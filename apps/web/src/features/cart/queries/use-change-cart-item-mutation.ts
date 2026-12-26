import { useApolloClient, useMutation } from '@apollo/client/react'
import {
  CartDocument,
  ChangeCartItemDocument,
  type CartItemQuantityInput,
} from '@/shared/graphql/generated'
import { changeCart } from '../utils'

export function useChangeCartItemMutation() {
  const client = useApolloClient()
  const [sendChange] = useMutation(ChangeCartItemDocument)

  function changeQuantity(input: CartItemQuantityInput) {
    return changeCart(client, async () => {
      const cart = client.readQuery({ query: CartDocument })?.cart

      const isInCart = cart?.items.some(({ sizeId }) => sizeId === input.sizeId)

      if (!isInCart) return

      const context = { fetchOptions: { keepalive: true } }
      const { data } = await sendChange({ variables: { input }, context })

      return data?.changeCartItem
    })
  }

  return { changeQuantity }
}
