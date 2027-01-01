import { Button, Table } from '@swoosh/ui'
import { RecordSection } from '@/shared/record'
import { useShopClosing, useShopDialog, useShopReopen } from '../../hooks'
import { createShopColumns } from '../../utils'
import { GUEST_REASON_ID, SHOPS_RESULTS_ID } from '../../constants'
import type { PickupBlockProps } from '../../types'
import { ShopClosing } from '../shop-closing'
import { ShopFormDialog } from '../shop-form-dialog'
import styles from './pickup-block.module.css'

export function PickupBlock({ shops, isGuest, reload }: PickupBlockProps) {
  const form = useShopDialog()

  const closing = useShopClosing(reload)

  const { reopen } = useShopReopen()

  const columns = createShopColumns({
    shops,
    isGuest,
    onEdit: form.show,
    onClose: closing.ask,
    onReopen: reopen,
  })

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
      <section
        id={SHOPS_RESULTS_ID}
        aria-label="Results"
        tabIndex={-1}
        className={styles.results}
      >
        <Table aria-label="Pickup shops" columns={columns} rows={shops} />
      </section>
      <ShopClosing closing={closing} />
      <ShopFormDialog
        shop={form.shop}
        isOpen={form.isOpen}
        reload={reload}
        onClose={form.close}
      />
    </RecordSection>
  )
}
