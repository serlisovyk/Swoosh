import { Icon } from '@ui/components/icon'
import { getNextSort, joinClassNames } from '@ui/utils'
import { SORT_ICONS } from '@ui/constants'
import type { TableColumnHeaderProps, TableRowData } from '@ui/types'
import styles from '../table.module.css'

export function TableColumnHeader<Row extends TableRowData>({
  column,
  sort,
  onSortChange,
}: TableColumnHeaderProps<Row>) {
  const { id, header, isSortable, isAlignedRight } = column

  const direction = sort?.columnId === id ? sort.direction : undefined
  const iconName = direction ? SORT_ICONS[direction] : 'chevrons-up-down'

  return (
    <th
      scope="col"
      aria-sort={direction}
      className={joinClassNames(
        styles.header,
        isAlignedRight ? styles.alignedRight : undefined,
      )}
    >
      {isSortable ? (
        <button
          type="button"
          className={styles.sort}
          onClick={() => onSortChange?.(getNextSort(sort, id))}
        >
          {header}
          <Icon name={iconName} />
        </button>
      ) : (
        header
      )}
    </th>
  )
}
