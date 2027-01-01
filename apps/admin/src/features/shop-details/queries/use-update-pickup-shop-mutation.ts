import { useMutation } from '@apollo/client/react'
import {
  UpdatePickupShopDocument,
  type PickupShopInput,
} from '@/shared/graphql/generated'

export function useUpdatePickupShopMutation() {
  const [sendChange, { loading }] = useMutation(UpdatePickupShopDocument)

  async function updatePickupShop(id: string, input: PickupShopInput) {
    await sendChange({ variables: { id, input } })
  }

  return { updatePickupShop, isUpdating: loading }
}
