import { PAGE_PARAMETER } from '../../constants'
import type { ListChanges } from '../../types'

export function toListQuery(
  searchParams: URLSearchParams,
  changes: ListChanges,
): string {
  const next = new URLSearchParams(searchParams)

  next.delete(PAGE_PARAMETER)

  for (const [name, value] of Object.entries(changes)) {
    if (value) {
      next.set(name, value)
    } else {
      next.delete(name)
    }
  }

  return next.toString()
}
