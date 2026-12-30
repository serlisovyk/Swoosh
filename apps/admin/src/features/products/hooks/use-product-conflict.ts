import { useState } from 'react'
import { useLoadProduct } from '../queries'
import type { Conflict } from '../types'

export function useProductConflict(id: string) {
  const [conflict, setConflict] = useState<Conflict>()

  const { loadProduct } = useLoadProduct()

  return {
    conflict,
    open: (isPublishing: boolean) => setConflict({ isPublishing }),
    close: () => setConflict(undefined),
    loadNewest: () => loadProduct(id),
  }
}
