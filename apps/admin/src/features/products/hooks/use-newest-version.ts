import { useState } from 'react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { ProductConflict, ProductDetails } from '../types'

export function useNewestVersion(
  conflict: ProductConflict,
  onShown: (product: ProductDetails) => void,
) {
  const [isReading, setIsReading] = useState(false)
  const [formKey, setFormKey] = useState(0)

  async function show() {
    setIsReading(true)

    try {
      const newest = await conflict.loadNewest()

      if (!newest) return

      setFormKey((current) => current + 1)
      conflict.close()
      onShown(newest)
    } catch (error) {
      toast.error(toApiFailure(error).message)
    } finally {
      setIsReading(false)
    }
  }

  return { isReading, formKey, show }
}
