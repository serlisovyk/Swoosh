import { Button, Table } from '@swoosh/ui'
import { RecordSection } from '@/shared/record'
import { useShopDialog } from '../../hooks'
import { createShopColumns } from '../../utils'
import { GUEST_REASON_ID } from '../../constants'
import type { PickupBlockProps } from '../../types'
import { ShopFormDialog } from '../shop-form-dialog'
import styles from './pickup-block.module.css'

export function PickupBlock({ shops, isGuest, reload }: PickupBlockProps) {
  const form = useShopDialog()

  const columns = createShopColumns({ isGuest, onEdit: form.show })

  return (
    <RecordSection title="Pickup shops">
      <Button
        icon="plus"
        disabled={isGuest}
        aria-describedby={isGuest ? GUEST_REASON_ID : undefined}
        onClick={() => form.show()}
      >
        New shop
      </Button>
      <div className={styles.table}>
        <Table aria-label="Pickup shops" columns={columns} rows={shops} />
      </div>
      <ShopFormDialog
        shop={form.shop}
        isOpen={form.isOpen}
        reload={reload}
        onClose={form.close}
      />
    </RecordSection>
  )
}
