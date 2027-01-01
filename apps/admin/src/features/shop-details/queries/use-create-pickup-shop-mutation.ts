import { useMutation } from '@apollo/client/react'
import {
  CreatePickupShopDocument,
  type PickupShopInput,
} from '@/shared/graphql/generated'

export function useCreatePickupShopMutation() {
  const [sendCreation, { loading }] = useMutation(CreatePickupShopDocument)

  async function createPickupShop(input: PickupShopInput) {
    await sendCreation({ variables: { input } })
  }

  return { createPickupShop, isCreating: loading }
}
