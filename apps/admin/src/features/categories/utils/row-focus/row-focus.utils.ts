import { CREATE_BUTTON_ID } from '../../constants'
import type { CategoryRow } from '../../types'

export function toDeleteButtonId(id: string) {
  return `category-${id}-delete`
}

export function focusNeighbour(categories: CategoryRow[], removedId: string) {
  const index = categories.findIndex((category) => category.id === removedId)
  const neighbour = categories[index + 1] ?? categories[index - 1]

  const targetId = neighbour ? toDeleteButtonId(neighbour.id) : CREATE_BUTTON_ID

  document.getElementById(targetId)?.focus()
}
