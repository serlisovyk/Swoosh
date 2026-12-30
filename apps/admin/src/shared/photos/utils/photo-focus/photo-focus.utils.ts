import { MOVE_DIRECTION } from '@/shared/constants'
import { toMoveButtonId } from '@/shared/utils'
import { ADD_PHOTOS_ID } from '../../constants'
import type { DraftPhoto } from '../../types'

export function toRemoveButtonId(key: string) {
  return `photo-${key}-remove`
}

export function focusMainPhoto(key: string) {
  const downId = toMoveButtonId(key, MOVE_DIRECTION.DOWN)

  document.getElementById(downId)?.focus()
}

export function focusNeighbourPhoto(photos: DraftPhoto[], removedKey: string) {
  const index = photos.findIndex(({ key }) => key === removedKey)
  const neighbour = photos[index + 1] ?? photos[index - 1]

  const targetId = neighbour ? toRemoveButtonId(neighbour.key) : ADD_PHOTOS_ID

  document.getElementById(targetId)?.focus()
}
