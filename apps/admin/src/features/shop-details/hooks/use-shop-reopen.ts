import { useRef } from 'react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { useSetPickupShopOpenMutation } from '../queries'
import type { ShopRow } from '../types'

export function useShopReopen() {
  const { setPickupShopOpen } = useSetPickupShopOpenMutation()
  const sentIds = useRef(new Set<string>())

  async function reopen({ id, name }: ShopRow) {
    if (sentIds.current.has(id)) return

    sentIds.current.add(id)

    try {
      await setPickupShopOpen(id, true)
    } catch (error) {
      toast.error(toApiFailure(error).message)

      return
    } finally {
      sentIds.current.delete(id)
    }

    toast.success(`${name} is open again.`)
  }

  return { reopen }
}
