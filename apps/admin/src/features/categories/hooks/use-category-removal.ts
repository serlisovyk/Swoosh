import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useApolloClient } from '@apollo/client/react'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast, useOpen } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { focusNeighbour } from '@/shared/list'
import { useDeleteCategoryMutation } from '../queries'
import { toDeleteButtonId } from '../utils'
import { CREATE_BUTTON_ID } from '../constants'
import type { CategoryRow, ReloadCategories } from '../types'

export function useCategoryRemoval(
  categories: CategoryRow[],
  reload: ReloadCategories,
) {
  const client = useApolloClient()
  const { deleteCategory, isDeleting } = useDeleteCategoryMutation()
  const { isOpen, open, close } = useOpen()

  const [category, setCategory] = useState<CategoryRow>()
  const [isInUse, setIsInUse] = useState(false)

  function ask(target: CategoryRow) {
    setCategory(target)
    setIsInUse(false)
    open()
  }

  function cancel() {
    if (!isDeleting) close()
  }

  function leave(removed: CategoryRow, message: string) {
    toast.success(message)
    flushSync(close)
    focusNeighbour(categories, removed.id, toDeleteButtonId, CREATE_BUTTON_ID)

    client.cache.evict({ id: client.cache.identify(removed) })
    client.cache.gc()
  }

  async function remove() {
    if (!category || isDeleting) return

    setIsInUse(false)

    try {
      await deleteCategory(category.id)
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code === API_FAILURE_CODE.NOT_FOUND) {
        leave(category, 'The category was already deleted')
        await reload()
      } else if (code === API_FAILURE_CODE.CONFLICT) {
        setIsInUse(true)
      } else {
        toast.error(message)
      }

      return
    }

    leave(category, 'Category deleted')
  }

  return { isOpen, category, isInUse, isDeleting, ask, cancel, close, remove }
}
