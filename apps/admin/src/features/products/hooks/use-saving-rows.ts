import { useState } from 'react'

export function useSavingRows() {
  const [savingIds, setSavingIds] = useState(new Set<string>())

  function markSaving(id: string, isSaving: boolean) {
    setSavingIds((current) => {
      const ids = new Set(current)

      if (isSaving) {
        ids.add(id)
      } else {
        ids.delete(id)
      }

      return ids
    })
  }

  return { savingIds, markSaving }
}
