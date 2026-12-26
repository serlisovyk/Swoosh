import { useApolloClient, useMutation } from '@apollo/client/react'
import { ClearCartDocument } from '@/shared/graphql/generated'
import { changeCart } from '../utils'

export function useClearCartMutation() {
  const client = useApolloClient()
  const [sendClear] = useMutation(ClearCartDocument)

  function clearCart() {
    return changeCart(client, async () => {
      const { data } = await sendClear()

      return data?.clearCart
    })
  }

  return { clearCart }
}
