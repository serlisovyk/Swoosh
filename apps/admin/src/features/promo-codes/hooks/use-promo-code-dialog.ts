import { useState } from 'react'
import { useOpen } from '@swoosh/ui'
import type { PromoCodeRow } from '../types'

export function usePromoCodeDialog() {
  const { isOpen, open, close } = useOpen()

  const [promoCode, setPromoCode] = useState<PromoCodeRow>()

  function show(target?: PromoCodeRow) {
    setPromoCode(target)
    open()
  }

  return { isOpen, promoCode, show, close }
}
