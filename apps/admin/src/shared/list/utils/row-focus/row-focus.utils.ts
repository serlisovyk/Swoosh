export function focusNeighbour(
  rows: { id: string }[],
  removedId: string,
  toButtonId: (id: string) => string,
  fallbackId: string,
) {
  const index = rows.findIndex((row) => row.id === removedId)
  const neighbour = rows[index + 1] ?? rows[index - 1]

  const targetId = neighbour ? toButtonId(neighbour.id) : fallbackId

  document.getElementById(targetId)?.focus()
}
