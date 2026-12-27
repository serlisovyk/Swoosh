import { OrderList } from '@/features/orders'
import { Page } from '@/shared/components'

export function OrdersPage() {
  return (
    <Page heading="Orders">
      <OrderList />
    </Page>
  )
}
