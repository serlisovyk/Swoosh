import { joinClassNames } from '@ui/utils'
import type { TableDetailsProps } from '@ui/types'
import styles from '../../table.module.css'

export function TableDetails({ columnCount, children }: TableDetailsProps) {
  return (
    <tr className={joinClassNames(styles.row, styles.detailsRow)}>
      <td colSpan={columnCount} className={styles.details}>
        {children}
      </td>
    </tr>
  )
}
