import { MOVE_DIRECTION, OPPOSITE_DIRECTIONS } from '../../constants'
import type { MoveDirection, MovedButton } from '../../types'

export function toMoveButtonId(id: string, direction: MoveDirection) {
  return `category-${id}-${direction}`
}

export function focusMoveButton({ id, direction, place, count }: MovedButton) {
  const pressedId = toMoveButtonId(id, direction)
  const { activeElement } = document

  const hasLeft =
    activeElement !== document.body && activeElement?.id !== pressedId

  if (hasLeft) return

  const edge = direction === MOVE_DIRECTION.UP ? 1 : count
  const target = place === edge ? OPPOSITE_DIRECTIONS[direction] : direction

  document.getElementById(toMoveButtonId(id, target))?.focus()
}
