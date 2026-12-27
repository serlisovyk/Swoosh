import { joinClassNames } from '@ui/utils'
import type { TableCellProps, TableRowData } from '@ui/types'
import styles from '../../table.module.css'

export function TableCell<Row extends TableRowData>({
  row,
  column,
}: TableCellProps<Row>) {
  const { header, renderCell, isAlignedRight, hasLongWords } = column

  return (
    <td
      className={joinClassNames(
        styles.cell,
        isAlignedRight ? styles.alignedRight : undefined,
        hasLongWords ? styles.breakable : undefined,
      )}
    >
      <span className={styles.label}>{header}</span>
      <div className={styles.value}>{renderCell(row)}</div>
    </td>
  )
}
