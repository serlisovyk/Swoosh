import { Table } from '@swoosh/ui'
import { RecordSection } from '@/shared/record'
import { toPairRows } from '../../../../utils'
import { PAIR_COLUMNS } from '../../../../constants/pair-columns.constants'
import type { OrderPartProps } from '../../../../types'
import styles from './order-pairs.module.css'

export function OrderPairs({ order }: OrderPartProps) {
  const { items } = order

  return (
    <RecordSection title="Pairs">
      <Table
        aria-label="Pairs"
        columns={PAIR_COLUMNS}
        rows={toPairRows(items)}
        className={styles.table}
      />
    </RecordSection>
  )
}
