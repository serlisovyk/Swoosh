import { useApolloClient, useMutation } from '@apollo/client/react'
import { toast } from '@swoosh/ui'
import {
  AddToCartDocument,
  type CartItemQuantityInput,
} from '@/shared/graphql/generated'
import { changeCart } from '../utils'

export function useAddToCartMutation() {
  const client = useApolloClient()
  const [sendAdd, { loading }] = useMutation(AddToCartDocument)

  function addToCart(input: CartItemQuantityInput) {
    return changeCart(client, async () => {
      const { data } = await sendAdd({ variables: { input } })

      toast.success('Added to cart')

      return data?.addToCart
    })
  }

  return { addToCart, isAdding: loading }
}
