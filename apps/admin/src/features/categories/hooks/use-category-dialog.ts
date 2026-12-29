import { useState } from 'react'
import { useOpen } from '@swoosh/ui'
import type { CategoryRow } from '../types'

export function useCategoryDialog() {
  const { isOpen, open, close } = useOpen()

  const [category, setCategory] = useState<CategoryRow>()

  function show(target?: CategoryRow) {
    setCategory(target)
    open()
  }

  return { isOpen, category, show, close }
}
