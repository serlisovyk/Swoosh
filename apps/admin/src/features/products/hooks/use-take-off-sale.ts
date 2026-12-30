import { useState } from 'react'
import { flushSync } from 'react-dom'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { useUpdateProductMutation } from '../queries'
import { TAKEN_OFF_MESSAGE } from '../constants'
import type { ProductDetails } from '../types'

export function useTakeOffSale(
  base: ProductDetails,
  onTakenOff: (product: ProductDetails) => void,
) {
  const [isTakingOff, setIsTakingOff] = useState(false)

  const { updateProduct } = useUpdateProductMutation()

  async function takeOff() {
    if (isTakingOff) return

    setIsTakingOff(true)

    try {
      const saved = await updateProduct(base.id, { isWithdrawn: true })

      if (!saved) return

      flushSync(() => {
        setIsTakingOff(false)
        onTakenOff(saved)
      })
      toast.success(TAKEN_OFF_MESSAGE)
    } catch (error) {
      setIsTakingOff(false)
      toast.error(toApiFailure(error).message)
    }
  }

  return { isTakingOff, takeOff }
}
