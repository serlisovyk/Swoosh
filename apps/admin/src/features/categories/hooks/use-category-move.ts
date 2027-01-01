import { useState } from 'react'
import { flushSync } from 'react-dom'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { MOVE_STEPS } from '@/shared/constants'
import type { MoveDirection } from '@/shared/types'
import { focusMoveButton } from '@/shared/utils'
import { useMoveCategoryMutation } from '../queries'
import type { CategoryRow, ReloadCategories } from '../types'

export function useCategoryMove(
  categories: CategoryRow[],
  reload: ReloadCategories,
) {
  const { moveCategory, isMoving } = useMoveCategoryMutation()

  const [announcement, setAnnouncement] = useState('')

  async function move(
    { id, name }: CategoryRow,
    direction: MoveDirection,
  ): Promise<void> {
    if (isMoving) return

    const index = categories.findIndex((category) => category.id === id)

    const newPlace = index + 1 + MOVE_STEPS[direction]

    try {
      const reorderedCategories = await moveCategory(id, newPlace)

      const place =
        reorderedCategories.findIndex((category) => category.id === id) + 1
      const count = reorderedCategories.length

      flushSync(() => setAnnouncement(`${name}, ${place} of ${count}`))
      focusMoveButton({ id, direction, place, count })
    } catch (error) {
      toast.error(toApiFailure(error).message)
      await reload()
    }
  }

  return { announcement, isMoving, move }
}
