import { useState } from 'react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { Conflict } from '../types'

export function useNewestVersion<Version>(
  conflict: Conflict<Version>,
  onShown: (newest: Version) => void,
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
