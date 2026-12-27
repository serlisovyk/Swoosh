import { SORT_DIRECTION } from '@ui/constants'
import type { TableSort } from '@ui/types'

export function getNextSort(
  sort: TableSort | undefined,
  columnId: string,
): TableSort {
  const { ASCENDING, DESCENDING } = SORT_DIRECTION

  const isDescending =
    sort?.columnId === columnId && sort.direction === DESCENDING

  return { columnId, direction: isDescending ? ASCENDING : DESCENDING }
}
