import { Skeleton } from '@ui/components/skeleton'
import { joinClassNames } from '@ui/utils'
import { SKELETON_ROWS } from '@ui/constants'
import type { TableRowData, TableSkeletonProps } from '@ui/types'
import styles from '../table.module.css'

export function TableSkeleton<Row extends TableRowData>({
  columns,
}: TableSkeletonProps<Row>) {
  return SKELETON_ROWS.map((key) => (
    <tr key={key} aria-hidden="true" className={styles.row}>
      {columns.map((column) => (
        <td
          key={column.id}
          className={joinClassNames(
            styles.placeholder,
            column.isAlignedRight ? styles.alignedRight : undefined,
          )}
        >
          <Skeleton className={styles.bar} />
        </td>
      ))}
    </tr>
  ))
}
