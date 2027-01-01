import { Table } from '@swoosh/ui'
import { toDayRows } from '../../../utils'
import { DAY_COLUMNS, TABLE_LABEL, TABLE_SUMMARY } from '../../../constants'
import type { DayTableProps } from '../../../types'
import styles from './day-table.module.css'

export function DayTable({ days }: DayTableProps) {
  return (
    <details>
      <summary className={styles.summary}>{TABLE_SUMMARY}</summary>
      <Table
        aria-label={TABLE_LABEL}
        columns={DAY_COLUMNS}
        rows={toDayRows(days)}
      />
    </details>
  )
}
