import { EmptyState } from '@/shared/components'

export function EmptyOrderHistory() {
  return (
    <EmptyState icon="layout-list" title="No orders yet" headingLevel={3}>
      Your orders will appear here. You will find plenty of interesting pairs on
      the <strong>Catalog</strong> page.
    </EmptyState>
  )
}
