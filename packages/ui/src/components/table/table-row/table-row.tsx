import type { TableRowData, TableRowProps } from '@ui/types'
import { TableCell } from './table-cell'
import { TableDetails } from './table-details'
import styles from '../table.module.css'

export function TableRow<Row extends TableRowData>({
  row,
  columns,
  details,
}: TableRowProps<Row>) {
  return (
    <>
      <tr className={styles.row}>
        {columns.map((column) => (
          <TableCell key={column.id} row={row} column={column} />
        ))}
      </tr>
      {details && (
        <TableDetails columnCount={columns.length}>{details}</TableDetails>
      )}
    </>
  )
}
