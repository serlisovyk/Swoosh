import type { IdentifiedRow } from '../../types'

export function focusNeighbour(
  rows: IdentifiedRow[],
  removedId: string,
  toButtonId: (id: string) => string,
  fallbackId: string,
) {
  const index = rows.findIndex((row) => row.id === removedId)
  const neighbour = rows[index + 1] ?? rows[index - 1]

  const targetId = neighbour ? toButtonId(neighbour.id) : fallbackId

  document.getElementById(targetId)?.focus()
}
