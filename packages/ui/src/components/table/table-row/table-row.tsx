import type { TableRowData, TableRowProps } from '@ui/types'
import { TableCell } from './table-cell'
import styles from '../table.module.css'

export function TableRow<Row extends TableRowData>({
  row,
  columns,
}: TableRowProps<Row>) {
  return (
    <tr className={styles.row}>
      {columns.map((column) => (
        <TableCell key={column.id} row={row} column={column} />
      ))}
    </tr>
  )
}
