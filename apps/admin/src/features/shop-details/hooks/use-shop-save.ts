import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { PickupShopInput } from '@/shared/graphql/generated'
import {
  useCreatePickupShopMutation,
  useUpdatePickupShopMutation,
} from '../queries'
import type { ShopSaveParts } from '../types'

export function useShopSave({ shop, reload, onSaved }: ShopSaveParts) {
  const { createPickupShop, isCreating } = useCreatePickupShopMutation()
  const { updatePickupShop, isUpdating } = useUpdatePickupShopMutation()

  async function send(input: PickupShopInput) {
    if (shop) return updatePickupShop(shop.id, input)

    await createPickupShop(input)
    await reload()
  }

  async function save(input: PickupShopInput) {
    try {
      await send(input)
    } catch (error) {
      return toApiFailure(error)
    }

    toast.success(shop ? 'Shop saved' : 'Shop created')
    onSaved()
  }

  return { isSaving: isCreating || isUpdating, save }
}
