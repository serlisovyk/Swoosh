import { CustomerList } from '@/features/customers'
import { AdminOnlyPage } from '@/shared/components'
import { useIsGuest } from '@/shared/session'

export function CustomersPage() {
  const isGuest = useIsGuest()

  return (
    <AdminOnlyPage heading="Customers">
      {isGuest && <p>This section is for the staff only.</p>}
      {!isGuest && <CustomerList />}
    </AdminOnlyPage>
  )
}
