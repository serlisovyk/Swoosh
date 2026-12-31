import { useState } from 'react'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import type { RefusedSave } from '../types'

export function useConflict<Version>(
  loadNewest: () => Promise<Version | undefined>,
) {
  const [conflict, setConflict] = useState<RefusedSave>()

  async function readNewest() {
    try {
      await loadNewest()
    } catch (error) {
      toast.error(toApiFailure(error).message)
    }
  }

  async function open(isPublishing: boolean) {
    await readNewest()
    setConflict({ isPublishing })
  }

  return { conflict, open, close: () => setConflict(undefined), loadNewest }
}
