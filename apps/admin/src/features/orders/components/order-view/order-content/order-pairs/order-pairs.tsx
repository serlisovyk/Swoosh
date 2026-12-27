import { Table } from '@swoosh/ui'
import { toPairRows } from '../../../../utils'
import { PAIR_COLUMNS } from '../../../../constants/pair-columns.constants'
import type { OrderPartProps } from '../../../../types'
import { OrderSection } from '../../../order-section'
import styles from './order-pairs.module.css'

export function OrderPairs({ order }: OrderPartProps) {
  const { items } = order

  return (
    <OrderSection title="Pairs">
      <Table
        aria-label="Pairs"
        columns={PAIR_COLUMNS}
        rows={toPairRows(items)}
        className={styles.table}
      />
    </OrderSection>
  )
}
