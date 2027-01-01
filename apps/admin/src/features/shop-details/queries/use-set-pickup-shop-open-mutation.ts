import { useMutation } from '@apollo/client/react'
import { SetPickupShopOpenDocument } from '@/shared/graphql/generated'

export function useSetPickupShopOpenMutation() {
  const [sendChange, { loading }] = useMutation(SetPickupShopOpenDocument)

  async function setPickupShopOpen(id: string, isOpen: boolean) {
    await sendChange({ variables: { id, isOpen } })
  }

  return { setPickupShopOpen, isSending: loading }
}
