import { useState } from 'react'
import { useOpen } from '@swoosh/ui'
import type { ShopRow } from '../types'

export function useShopDialog() {
  const { isOpen, open, close } = useOpen()

  const [shop, setShop] = useState<ShopRow>()

  function show(target?: ShopRow) {
    setShop(target)
    open()
  }

  return { isOpen, shop, show, close }
}
