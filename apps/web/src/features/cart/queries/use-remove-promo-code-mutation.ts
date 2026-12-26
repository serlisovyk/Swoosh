import { useApolloClient, useMutation } from '@apollo/client/react'
import { RemovePromoCodeDocument } from '@/shared/graphql/generated'
import { changeCart } from '../utils'

export function useRemovePromoCodeMutation() {
  const client = useApolloClient()
  const [sendRemove] = useMutation(RemovePromoCodeDocument)

  function removePromoCode() {
    return changeCart(client, async () => {
      const { data } = await sendRemove()

      return data?.removePromoCode
    })
  }

  return { removePromoCode }
}
