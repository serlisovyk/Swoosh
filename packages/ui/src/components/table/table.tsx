'use client'

import { joinClassNames } from '@ui/utils'
import type { TableProps, TableRowData } from '@ui/types'
import { TableColumnHeader } from './table-column-header'
import { TableRow } from './table-row'
import { TableSkeleton } from './table-skeleton'
import styles from './table.module.css'

export function Table<Row extends TableRowData>({
  'aria-label': label,
  columns,
  rows,
  renderDetails,
  sort,
  onSortChange,
  isLoading = false,
  notice,
  className,
}: TableProps<Row>) {
  const isFirstLoad = isLoading && rows.length === 0
  const hasNotice = !isLoading && Boolean(notice)

  return (
    <div className={joinClassNames(styles.table, className)}>
      <table
        aria-label={label}
        aria-busy={isLoading || undefined}
        className={styles.grid}
      >
        <thead className={styles.head}>
          <tr>
            {columns.map((column) => (
              <TableColumnHeader
                key={column.id}
                column={column}
                sort={sort}
                onSortChange={onSortChange}
              />
            ))}
          </tr>
        </thead>
        <tbody className={styles.body}>
          {!hasNotice &&
            rows.map((row) => (
              <TableRow
                key={row.id}
                row={row}
                columns={columns}
                details={renderDetails?.(row)}
              />
            ))}
          {isFirstLoad && <TableSkeleton columns={columns} />}
        </tbody>
      </table>
      <div aria-live="polite" aria-atomic="true">
        {isLoading && <span className={styles.announcement}>Loading</span>}
        {hasNotice && <div className={styles.notice}>{notice}</div>}
      </div>
    </div>
  )
}
