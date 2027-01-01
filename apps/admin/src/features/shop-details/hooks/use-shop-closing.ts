import { useState } from 'react'
import { flushSync } from 'react-dom'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast, useOpen } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { useSetPickupShopOpenMutation } from '../queries'
import { SHOPS_RESULTS_ID } from '../constants'
import type { ReloadShopDetails, ShopRow } from '../types'

export function useShopClosing(reload: ReloadShopDetails) {
  const { setPickupShopOpen, isSending } = useSetPickupShopOpenMutation()
  const { isOpen, open, close } = useOpen()

  const [shop, setShop] = useState<ShopRow>()
  const [isLastOpen, setIsLastOpen] = useState(false)

  function ask(target: ShopRow) {
    setShop(target)
    setIsLastOpen(false)
    open()
  }

  function dismiss() {
    if (isSending) return

    flushSync(close)

    if (isLastOpen) document.getElementById(SHOPS_RESULTS_ID)?.focus()
  }

  async function confirm() {
    if (!shop || isSending) return

    setIsLastOpen(false)

    try {
      await setPickupShopOpen(shop.id, false)
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code !== API_FAILURE_CODE.CONFLICT) {
        toast.error(message)

        return
      }

      setIsLastOpen(true)
      await reload()

      return
    }

    toast.success(`${shop.name} is closed.`)
    close()
  }

  return { isOpen, shop, isLastOpen, isSending, ask, dismiss, close, confirm }
}
